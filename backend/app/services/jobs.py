"""Job directories and download authorization.

Each job gets its own directory under the configured storage root. Downloads are
served only from the output path recorded for that job. Nothing in here returns
a filesystem path to the client.
"""

from __future__ import annotations

import json
import logging
import os
import re
import shutil
import stat
import threading
import time
import uuid
from dataclasses import dataclass, field
from pathlib import Path

from app.errors import NotFoundError, ProcessingFailedError

logger = logging.getLogger("convarter.jobs")

_JOB_ID = re.compile(
    r"^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$"
)

_TRANSIENT_SUBDIRS = (
    "inputs",
    "parts",
    "wm",
    "sig",
    "edit_images",
    "lo-work",
    "pdfa-work",
    "chrome-work",
    "tmp",
)

# Safety net for abandoned pending jobs that somehow outlived every worker timeout.
_MIN_STALE_PENDING_SECONDS = 900


@dataclass
class SavedFile:
    path: Path
    display_name: str
    size: int
    pages: int | None = None


@dataclass
class ProcessResult:
    path: Path
    download_name: str
    media_type: str
    meta: dict[str, int | float | str] = field(default_factory=dict)


@dataclass
class Job:
    id: str
    tool: str
    directory: Path
    created_at: float
    status: str = "pending"
    output_path: Path | None = None
    download_name: str | None = None
    media_type: str | None = None
    meta: dict[str, int | float | str] = field(default_factory=dict)
    deferred_discard: bool = False


class JobStore:
    def __init__(self, root: Path, ttl_seconds: int) -> None:
        self.root = root
        self.ttl_seconds = ttl_seconds
        self._jobs: dict[str, Job] = {}
        self._failed_removals: set[str] = set()
        self._lock = threading.Lock()

    def prepare(self) -> None:
        """Create storage, restore unexpired downloads, and drop incomplete leftovers.

        A finished job is recorded in ``job.json`` inside its directory. Replacing
        the container reloads those jobs and scrubs any leftover transient subdirs.
        Directories without a valid record are removed. This never deletes the
        storage directory itself.
        """
        self.root.mkdir(parents=True, exist_ok=True)
        self.root = self.root.resolve()
        os.chmod(self.root, 0o700)
        to_remove: list[Path] = []
        restored: list[Job] = []
        with self._lock:
            self._jobs.clear()
            self._failed_removals.clear()
            try:
                children = list(self.root.iterdir())
            except OSError as exc:
                logger.warning("failed to list storage root during prepare errno=%s", exc.errno)
                children = []
            for child in children:
                job = self._load_job(child)
                if job is None or self._expired(job):
                    to_remove.append(child)
                    continue
                self._jobs[job.id] = job
                restored.append(job)

        for job in restored:
            self.delete_inputs(job)
        for child in to_remove:
            if not self._remove_path(child):
                with self._lock:
                    self._failed_removals.add(child.name)

    def create(self, tool: str) -> Job:
        job_id = str(uuid.uuid4())
        self.root.mkdir(parents=True, exist_ok=True)
        self.root = self.root.resolve()
        directory = self.root / job_id
        job = Job(id=job_id, tool=tool, directory=directory, created_at=time.time())
        # Register in _jobs BEFORE touching disk so orphan sweeps never race with create().
        with self._lock:
            self._jobs[job_id] = job
            self._failed_removals.discard(job_id)
        try:
            inputs = directory / "inputs"
            inputs.mkdir(parents=True, mode=0o700)
            os.chmod(directory, 0o700)
        except BaseException:
            with self._lock:
                self._jobs.pop(job_id, None)
            self._remove_path(directory)
            raise
        return job

    def complete(self, job: Job, result: ProcessResult) -> None:
        output = result.path.resolve()
        root = job.directory.resolve()
        if (
            result.path.is_symlink()
            or not output.is_relative_to(root)
            or not output.is_file()
            or output.stat().st_size <= 0
        ):
            raise ProcessingFailedError()
        with self._lock:
            current = self._jobs.get(job.id)
            if current is None:
                raise ProcessingFailedError()
            current.output_path = output
            current.download_name = result.download_name
            current.media_type = result.media_type
            current.meta = result.meta
            self._write_manifest(current)
            current.status = "ready"

    def discard(self, job: Job) -> bool:
        with self._lock:
            self._jobs.pop(job.id, None)
            self._failed_removals.add(job.directory.name)
        removed = self._remove_path(job.directory)
        if removed:
            with self._lock:
                self._failed_removals.discard(job.directory.name)
        return removed

    def delete_inputs(self, job: Job) -> None:
        """Remove primary inputs, secondary overlay assets, and intermediate working files."""
        for sub in _TRANSIENT_SUBDIRS:
            self._remove_path(job.directory / sub)

        if not job.directory.is_dir() or job.directory.is_symlink():
            return

        keep: set[Path] = {(job.directory / "job.json").resolve()}
        if job.output_path is not None:
            resolved_out = job.output_path.resolve()
            keep.add(resolved_out)
            parent = resolved_out.parent
            job_root = job.directory.resolve()
            while parent != job_root and parent.is_relative_to(job_root):
                keep.add(parent)
                parent = parent.parent

        try:
            entries = list(job.directory.iterdir())
        except OSError as exc:
            logger.warning("failed to scan job directory for transient cleanup errno=%s", exc.errno)
            return

        for entry in entries:
            try:
                if not entry.is_symlink() and entry.resolve() in keep:
                    continue
            except OSError:
                pass
            self._remove_path(entry)

    def get_ready(self, job_id: str) -> Job:
        if not _JOB_ID.match(job_id or ""):
            raise NotFoundError()
        with self._lock:
            job = self._jobs.get(job_id)
            if job is None or job.status != "ready" or job.output_path is None:
                raise NotFoundError()
            if self._expired(job):
                expired = job
            else:
                expired = None
        if expired is not None:
            self.discard(expired)
            raise NotFoundError()
        output = job.output_path.resolve()
        if (
            job.output_path.is_symlink()
            or not output.is_file()
            or not output.is_relative_to(job.directory.resolve())
        ):
            raise NotFoundError()
        return job

    def cleanup_expired(self) -> int:
        """Remove expired jobs, retry failed deletions, and sweep unrecorded orphan folders."""
        removed = 0
        failed_this_cycle: set[str] = set()
        with self._lock:
            expired = [job for job in self._jobs.values() if self._should_reap(job)]

        for job in expired:
            if self.discard(job):
                removed += 1
            else:
                failed_this_cycle.add(job.id)

        # Snapshot disk entries BEFORE reading active_ids so a concurrent create()
        # (which registers in _jobs before mkdir) can never be mistaken for an orphan.
        try:
            disk_entries = list(self.root.iterdir()) if self.root.is_dir() else []
        except OSError as exc:
            logger.warning("failed to scan storage directory during cleanup errno=%s", exc.errno)
            disk_entries = []

        with self._lock:
            active_ids = set(self._jobs.keys())
            retry_names = set(self._failed_removals) - active_ids

        seen_names: set[str] = set()
        for child in disk_entries:
            name = child.name
            seen_names.add(name)
            if name in active_ids or name in failed_this_cycle:
                continue
            if self._remove_path(child):
                removed += 1
                with self._lock:
                    self._failed_removals.discard(name)
            else:
                with self._lock:
                    self._failed_removals.add(name)

        # Clear any retry entries that are already gone from disk.
        for name in retry_names - seen_names:
            candidate = self.root / name
            if not candidate.exists() and not candidate.is_symlink():
                with self._lock:
                    self._failed_removals.discard(name)

        return removed

    def _expired(self, job: Job) -> bool:
        return (time.time() - job.created_at) >= self.ttl_seconds

    def _should_reap(self, job: Job) -> bool:
        age = time.time() - job.created_at
        if job.status == "pending":
            stale_limit = max(self.ttl_seconds, _MIN_STALE_PENDING_SECONDS)
            return age >= stale_limit
        return age >= self.ttl_seconds

    def _write_manifest(self, job: Job) -> None:
        if job.output_path is None or not job.download_name or not job.media_type:
            raise ProcessingFailedError()
        relative = job.output_path.resolve().relative_to(job.directory.resolve()).as_posix()
        payload = {
            "id": job.id,
            "tool": job.tool,
            "created_at": job.created_at,
            "status": "ready",
            "output": relative,
            "download_name": job.download_name,
            "media_type": job.media_type,
            "meta": job.meta,
        }
        temporary = job.directory / "job.json.tmp"
        target = job.directory / "job.json"
        temporary.write_text(json.dumps(payload), encoding="utf-8")
        os.chmod(temporary, 0o600)
        temporary.replace(target)

    def _load_job(self, directory: Path) -> Job | None:
        if not directory.is_dir() or directory.is_symlink() or not _JOB_ID.match(directory.name):
            return None
        manifest_path = directory / "job.json"
        if not manifest_path.is_file() or manifest_path.is_symlink():
            return None
        try:
            payload = json.loads(manifest_path.read_text(encoding="utf-8"))
            output_rel = str(payload["output"])
            if payload["id"] != directory.name or payload["status"] != "ready":
                return None
            if not output_rel or output_rel.startswith("/") or ".." in Path(output_rel).parts:
                return None
            raw_output = directory / output_rel
            if raw_output.is_symlink():
                return None
            output = raw_output.resolve()
            root = directory.resolve()
            if not output.is_file() or not output.is_relative_to(root):
                return None
            created_at = float(payload["created_at"])
            meta = payload.get("meta") or {}
            if not isinstance(meta, dict):
                return None
            clean_meta: dict[str, int | float | str] = {}
            for key, value in meta.items():
                if isinstance(value, (int, float, str)) and isinstance(key, str):
                    clean_meta[key] = value
            return Job(
                id=directory.name,
                tool=str(payload["tool"]),
                directory=directory,
                created_at=created_at,
                status="ready",
                output_path=output,
                download_name=str(payload["download_name"]),
                media_type=str(payload["media_type"]),
                meta=clean_meta,
            )
        except (OSError, json.JSONDecodeError, KeyError, TypeError, ValueError):
            return None

    def _remove_path(self, path: Path) -> bool:
        """Safely delete ``path`` inside ``self.root``. Returns True when gone."""
        try:
            if not path.exists() and not path.is_symlink():
                return True
            root = self.root.resolve()
            parent_resolved = path.parent.resolve()
            if not (parent_resolved == root or parent_resolved.is_relative_to(root)):
                return False
            if path.is_symlink():
                path.unlink(missing_ok=True)
                return not path.is_symlink()
            resolved = path.resolve()
            if resolved == root or not resolved.is_relative_to(root):
                return False
            if resolved.is_dir():
                shutil.rmtree(resolved, onerror=_repair_permissions_and_retry)
            else:
                try:
                    resolved.unlink(missing_ok=True)
                except PermissionError:
                    os.chmod(resolved.parent, stat.S_IRWXU)
                    os.chmod(resolved, stat.S_IRUSR | stat.S_IWUSR)
                    resolved.unlink(missing_ok=True)
        except OSError as exc:
            logger.warning(
                "storage cleanup failed entry_is_job=%s errno=%s",
                bool(_JOB_ID.match(path.name)),
                exc.errno,
            )
            return False
        return not (path.exists() or path.is_symlink())


def _repair_permissions_and_retry(func, target: str, _exc_info) -> None:
    """Repair read-only modes inside a job folder (never following symlinks) and retry once."""
    target_path = Path(target)
    if target_path.is_symlink():
        target_path.unlink(missing_ok=True)
        return
    parent = target_path.parent
    if not parent.is_symlink():
        try:
            os.chmod(parent, stat.S_IRWXU)
        except OSError:
            pass
    try:
        mode = stat.S_IRWXU if target_path.is_dir() else (stat.S_IRUSR | stat.S_IWUSR)
        os.chmod(target_path, mode)
    except OSError:
        pass
    func(target)
