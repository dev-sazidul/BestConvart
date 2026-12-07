"""Storage lifecycle, automatic cleanup, retry handling, restart recovery, and scheduler resilience tests."""

from __future__ import annotations

import asyncio
import errno
import io
import json
import logging
import os
import shutil
import tempfile
import time
from pathlib import Path
from unittest.mock import patch

import pytest
from PIL import Image, ImageDraw

from app.errors import NotFoundError
from app.main import _cleanup_loop
from app.services.jobs import JobStore, ProcessResult
from app.services.worker import cleanup_stale_worker_temps, run_tool
from tests.factories import pdf_bytes


def _png_bytes() -> bytes:
    img = Image.new("RGBA", (80, 40), (12, 95, 90, 255))
    draw = ImageDraw.Draw(img)
    draw.rectangle([5, 5, 75, 35], outline=(255, 255, 255, 255), width=2)
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    return buf.getvalue()


def _write_temp_and_finish(directory: Path) -> ProcessResult:
    # Verify child receives an isolated bc-work-* TMPDIR and write a temp file there.
    tmp = Path(tempfile.gettempdir())
    assert tmp.name.startswith("bc-work-")
    (tmp / "converter-scratch.tmp").write_bytes(b"scratch-bytes")
    out = directory / "output.pdf"
    out.write_bytes(pdf_bytes(["OK"]))
    return ProcessResult(path=out, download_name="out.pdf", media_type="application/pdf")


def test_successful_cleanup_removes_inputs_parts_and_secondary_overlays(client):
    source = pdf_bytes(["Page 1", "Page 2"])
    png = _png_bytes()

    # 1. Watermark PDF (creates wm/)
    wm_res = client.post(
        "/api/v1/tools/watermark",
        data={"mode": "image", "opacity": "0.3", "rotation": "0", "position": "center", "scale": "0.3", "pages": "all"},
        files=[
            ("files", ("doc.pdf", source, "application/pdf")),
            ("watermark_image", ("logo.png", png, "image/png")),
        ],
    )
    assert wm_res.status_code == 200, wm_res.text
    wm_job = client.app.state.store._jobs[wm_res.json()["job_id"]]
    assert sorted(p.name for p in wm_job.directory.iterdir()) == ["job.json", "output.pdf"]
    assert client.get(wm_res.json()["download_url"]).status_code == 200

    # 2. Sign PDF (creates sig/)
    placements = json.dumps([{"page": 1, "x": 0.2, "y": 0.2, "width": 0.2, "height": 0.1}])
    sig_res = client.post(
        "/api/v1/tools/sign",
        data={"placements": placements},
        files=[
            ("files", ("doc.pdf", source, "application/pdf")),
            ("signature_image", ("sig.png", png, "image/png")),
        ],
    )
    assert sig_res.status_code == 200, sig_res.text
    sig_job = client.app.state.store._jobs[sig_res.json()["job_id"]]
    assert sorted(p.name for p in sig_job.directory.iterdir()) == ["job.json", "output.pdf"]
    assert client.get(sig_res.json()["download_url"]).status_code == 200

    # 3. Edit PDF (creates edit_images/)
    ops = json.dumps([{"type": "image", "page": 1, "x": 0.2, "y": 0.2, "width": 0.2, "height": 0.1, "image_index": 0}])
    edit_res = client.post(
        "/api/v1/tools/edit",
        data={"operations": ops},
        files=[
            ("files", ("doc.pdf", source, "application/pdf")),
            ("images", ("stamp.png", png, "image/png")),
        ],
    )
    assert edit_res.status_code == 200, edit_res.text
    edit_job = client.app.state.store._jobs[edit_res.json()["job_id"]]
    assert sorted(p.name for p in edit_job.directory.iterdir()) == ["job.json", "output.pdf"]
    assert client.get(edit_res.json()["download_url"]).status_code == 200

    # 4. Split PDF multi-part ZIP (creates parts/)
    split_res = client.post(
        "/api/v1/tools/split",
        data={"mode": "pages"},
        files=[("files", ("doc.pdf", source, "application/pdf"))],
    )
    assert split_res.status_code == 200, split_res.text
    split_job = client.app.state.store._jobs[split_res.json()["job_id"]]
    assert sorted(p.name for p in split_job.directory.iterdir()) == ["job.json", "output.zip"]
    assert client.get(split_res.json()["download_url"]).status_code == 200


def test_failed_deletion_logs_safely_and_retries_without_touching_active_jobs(tmp_path: Path, caplog):
    storage = tmp_path / "storage"
    store = JobStore(storage, ttl_seconds=10)
    store.prepare()

    # Active in-flight pending job — must NEVER be touched by cleanup_expired().
    active_pending = store.create("merge")
    (active_pending.directory / "inputs" / "in-progress.pdf").write_bytes(b"%PDF-1.4 active")

    # Active unexpired ready job — must NEVER be deleted before TTL.
    active_ready = store.create("compress")
    out_ready = active_ready.directory / "output.pdf"
    out_ready.write_bytes(b"%PDF-1.4 ready")
    store.complete(active_ready, ProcessResult(path=out_ready, download_name="r.pdf", media_type="application/pdf"))
    store.delete_inputs(active_ready)

    # Expired ready job (backdated created_at).
    expired_job = store.create("split")
    out_exp = expired_job.directory / "output.pdf"
    out_exp.write_bytes(b"%PDF-1.4 expired")
    store.complete(expired_job, ProcessResult(path=out_exp, download_name="e.pdf", media_type="application/pdf"))
    store.delete_inputs(expired_job)
    expired_job.created_at = time.time() - 60

    # Unrecorded orphan directory on disk.
    orphan = storage / "99999999-9999-4999-8999-999999999999"
    orphan.mkdir(parents=True)
    readonly_file = orphan / "locked.tmp"
    readonly_file.write_bytes(b"read-only")
    os.chmod(readonly_file, 0o400)

    real_rmtree = shutil.rmtree
    fail_once = True

    def flaky_rmtree(target, *args, **kwargs):
        nonlocal fail_once
        if fail_once and Path(target).name == expired_job.id:
            fail_once = False
            raise OSError(errno.EBUSY, "Simulated busy file handle")
        return real_rmtree(target, *args, **kwargs)

    with caplog.at_level(logging.WARNING, logger="convarter.jobs"):
        with patch("app.services.jobs.shutil.rmtree", side_effect=flaky_rmtree):
            removed_first = store.cleanup_expired()

    # Orphan (including 0o400 read-only file) was removed; expired_job failed once and is queued for retry.
    assert removed_first == 1
    assert not orphan.exists()
    assert expired_job.directory.exists()
    assert expired_job.id in store._failed_removals
    assert any("storage cleanup failed" in rec.message for rec in caplog.records)
    # Logs must never leak filesystem directory paths.
    assert all(str(tmp_path) not in rec.getMessage() for rec in caplog.records)

    # Active pending and unexpired ready jobs are completely intact.
    assert (active_pending.directory / "inputs" / "in-progress.pdf").is_file()
    assert store.get_ready(active_ready.id).output_path == out_ready.resolve()

    # Next cleanup cycle retries and removes expired_job cleanly.
    removed_second = store.cleanup_expired()
    assert removed_second == 1
    assert not expired_job.directory.exists()
    assert expired_job.id not in store._failed_removals
    with pytest.raises(NotFoundError):
        store.get_ready(expired_job.id)


def test_restart_recovery_restores_valid_jobs_scrubs_transients_and_purges_expired(tmp_path: Path):
    storage = tmp_path / "persistent-volume"
    first = JobStore(storage, ttl_seconds=3600)
    first.prepare()

    # Valid ready job that still had leftover wm/ and inputs/ from an interrupted run.
    kept = first.create("watermark")
    kept_out = kept.directory / "output.pdf"
    kept_out.write_bytes(b"%PDF-1.4 kept")
    first.complete(kept, ProcessResult(path=kept_out, download_name="kept.pdf", media_type="application/pdf"))
    (kept.directory / "wm").mkdir(exist_ok=True)
    (kept.directory / "wm" / "logo.png").write_bytes(b"leftover")

    # Expired ready job on persistent volume.
    old = first.create("merge")
    old_out = old.directory / "output.pdf"
    old_out.write_bytes(b"%PDF-1.4 old")
    old.created_at = time.time() - 7200
    first.complete(old, ProcessResult(path=old_out, download_name="old.pdf", media_type="application/pdf"))

    # Incomplete job folder without job.json (crashed mid-upload).
    incomplete = first.create("ocr")
    (incomplete.directory / "inputs" / "partial.pdf").write_bytes(b"%PDF-1.4 partial")

    # Simulate container restart with a brand-new JobStore on the same volume.
    restarted = JobStore(storage, ttl_seconds=3600)
    restarted.prepare()

    assert not old.directory.exists()
    assert not incomplete.directory.exists()
    restored = restarted.get_ready(kept.id)
    assert restored.output_path is not None and restored.output_path.read_bytes() == b"%PDF-1.4 kept"
    assert sorted(p.name for p in kept.directory.iterdir()) == ["job.json", "output.pdf"]


def test_cleanup_scheduler_survives_exceptions_and_continues(tmp_path: Path, caplog):
    store = JobStore(tmp_path / "sched", ttl_seconds=60)
    store.prepare()
    calls = 0

    def boom_then_recover() -> int:
        nonlocal calls
        calls += 1
        if calls == 1:
            raise RuntimeError("simulated transient storage error")
        return 2

    async def exercise() -> None:
        sleep_calls = 0

        async def fast_sleep(_delay: float) -> None:
            nonlocal sleep_calls
            sleep_calls += 1
            if sleep_calls >= 3:
                raise asyncio.CancelledError()

        with (
            patch.object(store, "cleanup_expired", side_effect=boom_then_recover),
            patch("app.main.cleanup_stale_worker_temps", return_value=0),
            patch("app.main.asyncio.sleep", side_effect=fast_sleep),
        ):
            with pytest.raises(asyncio.CancelledError):
                await _cleanup_loop(store, interval=5, temp_max_age=180)

    with caplog.at_level(logging.INFO, logger="convarter"):
        asyncio.run(exercise())

    assert calls == 2
    assert any("cleanup scheduler iteration failed" in rec.getMessage() for rec in caplog.records)
    assert any("removed_jobs=2" in rec.getMessage() for rec in caplog.records)


def test_worker_isolates_and_cleans_temp_dirs(tmp_path: Path):
    sys_tmp = Path(tempfile.gettempdir())
    before = {p.name for p in sys_tmp.glob("bc-work-*")}

    job_dir = tmp_path / "worker-job"
    job_dir.mkdir(parents=True)
    res = run_tool(_write_temp_and_finish, {"directory": job_dir}, timeout=15)
    assert res.path.is_file()

    after = {p.name for p in sys_tmp.glob("bc-work-*")}
    assert after - before == set()

    # Stale bc-work-* directory from a prior hard kill is swept safely.
    stale = Path(tempfile.mkdtemp(prefix="bc-work-"))
    (stale / "leftover.tmp").write_bytes(b"stale")
    old_ts = time.time() - 600
    os.utime(stale, (old_ts, old_ts))
    assert cleanup_stale_worker_temps(max_age_seconds=60) >= 1
    assert not stale.exists()
