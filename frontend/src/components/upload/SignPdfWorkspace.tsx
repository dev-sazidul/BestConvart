"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AlertCircle, ChevronLeft, ChevronRight, Eraser, Loader2, PenTool, Plus, Trash2, Upload } from "lucide-react";
import { useLimits } from "@/components/limits/LimitsProvider";
import { Button } from "@/components/ui/Button";
import { Dropzone } from "@/components/upload/Dropzone";
import { ResultPanel } from "@/components/upload/ResultPanel";
import { ApiError, postForm, toApiError, type JobResult } from "@/lib/api";
import {
  isOverlayImageFile,
  validateContentDetailed,
  validateIncomingFilesDetailed,
  validateOverlayImageDetailed,
} from "@/lib/files";
import {
  resolveOutputKind,
  trackConversionFailure,
  trackConversionStart,
  trackConversionSuccess,
  trackFileUpload,
} from "@/lib/ga";
import type { ToolDefinition } from "@/lib/tools";
import { cn, focusRing } from "@/lib/utils";

type PagePreview = {
  page: number;
  page_count: number;
  width: number;
  height: number;
  image: string;
};

type Placement = {
  id: string;
  page: number;
  x: number;
  y: number;
  width: number;
  height: number;
};

async function fetchPagePreview(file: File, page: number, signal?: AbortSignal): Promise<PagePreview> {
  const form = new FormData();
  form.append("files", file, file.name);
  form.set("page", String(page));
  form.set("include_text", "false");
  let res: Response;
  try {
    res = await fetch("/api/v1/tools/preview", { method: "POST", body: form, signal });
  } catch {
    if (signal?.aborted) throw new ApiError("aborted", "The preview request was cancelled.", 0);
    throw toApiError(0, null);
  }
  const body = (await res.json().catch(() => null)) as (PagePreview & { error?: { code?: string; message?: string } }) | null;
  if (!res.ok || !body?.image) {
    if (body && typeof body === "object" && "error" in body && body.error?.message) {
      throw toApiError(res.status, body);
    }
    throw new ApiError(
      res.status === 413 ? "file_too_large" : "preview_failed",
      "We couldn't preview that PDF.",
      res.status,
    );
  }
  return body;
}

export function SignPdfWorkspace({ tool }: { tool: ToolDefinition }) {
  const limits = useLimits();
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [previews, setPreviews] = useState<Record<number, PagePreview>>({});
  const [pageCount, setPageCount] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);
  const [loadingPreview, setLoadingPreview] = useState(false);

  const [sigMode, setSigMode] = useState<"draw" | "upload">("draw");
  const [inkColor, setInkColor] = useState("#0F172A");
  const [sigUrl, setSigUrl] = useState<string | null>(null);
  const [sigFile, setSigFile] = useState<File | null>(null);
  const [sigAspect, setSigAspect] = useState(0.35);

  const [placements, setPlacements] = useState<Placement[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<JobResult | null>(null);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawingRef = useRef(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const previewAbortRef = useRef<AbortController | null>(null);
  const sigObjectUrlRef = useRef<string | null>(null);
  const dragRef = useRef<{ id: string; startX: number; startY: number; origX: number; origY: number } | null>(null);
  const stateRevRef = useRef(0);

  const replaceSigUrl = useCallback((nextUrl: string | null) => {
    if (sigObjectUrlRef.current) {
      URL.revokeObjectURL(sigObjectUrlRef.current);
    }
    sigObjectUrlRef.current = nextUrl;
    setSigUrl(nextUrl);
  }, []);

  useEffect(() => () => {
    if (sigObjectUrlRef.current) {
      URL.revokeObjectURL(sigObjectUrlRef.current);
    }
  }, []);

  const loadPage = useCallback(
    async (file: File, page: number) => {
      previewAbortRef.current?.abort();
      const controller = new AbortController();
      previewAbortRef.current = controller;
      setLoadingPreview(true);
      setError(null);
      try {
        const data = await fetchPagePreview(file, page, controller.signal);
        setPageCount(data.page_count);
        setPreviews((prev) => ({ ...prev, [page]: data }));
      } catch (err) {
        if (controller.signal.aborted || (err instanceof ApiError && err.code === "aborted")) return;
        const code = err instanceof ApiError ? err.code : "preview_failed";
        const status = err instanceof ApiError ? err.status : 0;
        trackConversionFailure({
          attemptId: `preview:${tool.slug}:rev${stateRevRef.current}:p${page}:${code}`,
          tool,
          fileCount: 1,
          errorCode: code,
          failureSource: "server",
          httpStatus: status,
        });
        setError(err instanceof Error ? err.message : "Could not load page preview.");
      } finally {
        if (previewAbortRef.current === controller) {
          setLoadingPreview(false);
        }
      }
    },
    [tool],
  );

  async function onPdfFiles(incoming: File[]) {
    if (incoming.length === 0) return;
    const { accepted, error: problem, errorCode } = validateIncomingFilesDetailed(incoming, [], tool, limits);
    if (problem || accepted.length === 0) {
      trackConversionFailure({
        attemptId: crypto.randomUUID(),
        tool,
        fileCount: incoming.length,
        errorCode: errorCode ?? "empty_upload",
        failureSource: "client",
        httpStatus: 0,
      });
      setError(problem || tool.minMessage);
      return;
    }
    const file = accepted[0];
    const contentFailure = await validateContentDetailed(file, tool);
    if (contentFailure) {
      trackConversionFailure({
        attemptId: crypto.randomUUID(),
        tool,
        fileCount: 1,
        errorCode: contentFailure.code,
        failureSource: "client",
        httpStatus: 0,
      });
      setError(contentFailure.message);
      return;
    }
    stateRevRef.current += 1;
    trackFileUpload({
      uploadId: crypto.randomUUID(),
      tool,
      fileCount: 1,
      totalSizeBytes: file.size,
      uploadRole: "primary",
    });
    setPdfFile(file);
    setPreviews({});
    setCurrentPage(1);
    setPlacements([]);
    setResult(null);
    await loadPage(file, 1);
  }

  async function goToPage(nextPage: number) {
    if (!pdfFile || nextPage < 1 || nextPage > pageCount) return;
    setCurrentPage(nextPage);
    if (!previews[nextPage]) {
      await loadPage(pdfFile, nextPage);
    }
  }

  function exportDrawnSignature() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.toBlob((blob) => {
      if (!blob) return;
      stateRevRef.current += 1;
      const file = new File([blob], "signature.png", { type: "image/png" });
      setSigFile(file);
      replaceSigUrl(URL.createObjectURL(blob));
      setSigAspect(canvas.height / canvas.width);
    }, "image/png");
  }

  function clearCanvas() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    ctx?.clearRect(0, 0, canvas.width, canvas.height);
    if (sigMode === "draw") {
      stateRevRef.current += 1;
      setSigFile(null);
      replaceSigUrl(null);
    }
  }

  function onPointerDownCanvas(e: React.PointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.setPointerCapture(e.pointerId);
    const rect = canvas.getBoundingClientRect();
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    drawingRef.current = true;
    const px = ((e.clientX - rect.left) / rect.width) * canvas.width;
    const py = ((e.clientY - rect.top) / rect.height) * canvas.height;
    ctx.strokeStyle = inkColor;
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(px + 0.1, py + 0.1);
    ctx.stroke();
  }

  function onPointerMoveCanvas(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!drawingRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.lineTo(
      ((e.clientX - rect.left) / rect.width) * canvas.width,
      ((e.clientY - rect.top) / rect.height) * canvas.height,
    );
    ctx.stroke();
  }

  function onPointerUpCanvas() {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    exportDrawnSignature();
  }

  async function onUploadSignature(file: File | null) {
    if (!file) return;
    const overlayErr = validateOverlayImageDetailed(file, limits, pdfFile?.size ?? 0);
    if (overlayErr) {
      trackConversionFailure({
        attemptId: crypto.randomUUID(),
        tool,
        fileCount: 1,
        errorCode: overlayErr.code,
        failureSource: "client",
        httpStatus: 0,
      });
      setError(overlayErr.message);
      return;
    }
    if (!(await isOverlayImageFile(file))) {
      trackConversionFailure({
        attemptId: crypto.randomUUID(),
        tool,
        fileCount: 1,
        errorCode: "invalid_image",
        failureSource: "client",
        httpStatus: 0,
      });
      setError(`“${file.name}” needs to be a PNG or JPG image.`);
      return;
    }
    const maxPixels = limits.max_image_pixels ?? 40_000_000;
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      if (img.naturalWidth * img.naturalHeight > maxPixels) {
        URL.revokeObjectURL(url);
        trackConversionFailure({
          attemptId: crypto.randomUUID(),
          tool,
          fileCount: 1,
          errorCode: "image_too_large",
          failureSource: "client",
          httpStatus: 0,
        });
        setError(`“${file.name}” is too large to process.`);
        return;
      }
      stateRevRef.current += 1;
      setError(null);
      trackFileUpload({
        uploadId: crypto.randomUUID(),
        tool,
        fileCount: 1,
        totalSizeBytes: file.size,
        uploadRole: "signature",
      });
      setSigAspect(img.height / Math.max(1, img.width));
      setSigFile(file);
      replaceSigUrl(url);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      trackConversionFailure({
        attemptId: crypto.randomUUID(),
        tool,
        fileCount: 1,
        errorCode: "invalid_image",
        failureSource: "client",
        httpStatus: 0,
      });
      setError(`“${file.name}” is damaged or isn't a supported image.`);
    };
    img.src = url;
  }

  function placeSignatureOnCurrentPage() {
    if (!sigFile) {
      trackConversionFailure({
        attemptId: `client:${tool.slug}:rev${stateRevRef.current}:invalid_option`,
        tool,
        fileCount: pdfFile ? 1 : 0,
        errorCode: "invalid_option",
        failureSource: "client",
        httpStatus: 0,
      });
      setError("Draw or upload a signature first.");
      return;
    }
    if (placements.length >= 50) {
      trackConversionFailure({
        attemptId: `client:${tool.slug}:rev${stateRevRef.current}:too_many_operations`,
        tool,
        fileCount: 2,
        errorCode: "too_many_operations",
        failureSource: "client",
        httpStatus: 0,
      });
      setError("Too many signature placements (maximum 50).");
      return;
    }
    stateRevRef.current += 1;
    const preview = previews[currentPage];
    const pageRatio = preview ? preview.width / Math.max(1, preview.height) : 0.77;
    const width = 0.25;
    const height = Math.min(0.35, Math.max(0.05, width * sigAspect * pageRatio));
    const id = crypto.randomUUID();
    setPlacements((prev) => [...prev, { id, page: currentPage, x: 0.37, y: 0.72, width, height }]);
    setSelectedId(id);
    setError(null);
  }

  useEffect(() => {
    function onMove(e: PointerEvent) {
      const drag = dragRef.current;
      const stage = stageRef.current;
      if (!drag || !stage) return;
      const rect = stage.getBoundingClientRect();
      const dx = (e.clientX - drag.startX) / rect.width;
      const dy = (e.clientY - drag.startY) / rect.height;
      setPlacements((prev) =>
        prev.map((item) =>
          item.id === drag.id
            ? {
                ...item,
                x: Math.max(0, Math.min(1 - item.width, drag.origX + dx)),
                y: Math.max(0, Math.min(1 - item.height, drag.origY + dy)),
              }
            : item,
        ),
      );
    }
    function onUp() {
      dragRef.current = null;
    }
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
  }, []);

  async function onSubmit() {
    if (submitting) return;
    const currentFiles = (pdfFile ? 1 : 0) + (sigFile ? 1 : 0);
    if (!pdfFile || !sigFile) {
      trackConversionFailure({
        attemptId: `client:${tool.slug}:rev${stateRevRef.current}:${pdfFile ? "invalid_option" : "empty_upload"}`,
        tool,
        fileCount: currentFiles,
        errorCode: pdfFile ? "invalid_option" : "empty_upload",
        failureSource: "client",
        httpStatus: 0,
      });
      setError("Upload a PDF and create or upload a signature.");
      return;
    }
    if (placements.length === 0) {
      trackConversionFailure({
        attemptId: `client:${tool.slug}:rev${stateRevRef.current}:invalid_option`,
        tool,
        fileCount: 2,
        errorCode: "invalid_option",
        failureSource: "client",
        httpStatus: 0,
      });
      setError("Click “Place signature on page” before saving.");
      return;
    }
    if (placements.length > 50) {
      trackConversionFailure({
        attemptId: `client:${tool.slug}:rev${stateRevRef.current}:too_many_operations`,
        tool,
        fileCount: 2,
        errorCode: "too_many_operations",
        failureSource: "client",
        httpStatus: 0,
      });
      setError("Too many signature placements (maximum 50).");
      return;
    }
    const overlayErr = validateOverlayImageDetailed(sigFile, limits, pdfFile.size);
    if (overlayErr) {
      trackConversionFailure({
        attemptId: `client:${tool.slug}:rev${stateRevRef.current}:${overlayErr.code}`,
        tool,
        fileCount: 2,
        errorCode: overlayErr.code,
        failureSource: "client",
        httpStatus: 0,
      });
      setError(overlayErr.message);
      return;
    }
    setSubmitting(true);
    setProgress(0);
    setError(null);
    const controller = new AbortController();
    abortRef.current = controller;
    const form = new FormData();
    form.append("files", pdfFile, pdfFile.name);
    form.append("signature_image", sigFile, sigFile.name);
    form.set(
      "placements",
      JSON.stringify(
        placements.map(({ page, x, y, width, height }) => ({ page, x, y, width, height })),
      ),
    );
    const attemptId = crypto.randomUUID();
    const inputFileCount = 2;
    const totalInputBytes = pdfFile.size + sigFile.size;
    trackConversionStart({
      attemptId,
      tool,
      fileCount: inputFileCount,
      totalSizeBytes: totalInputBytes,
      inputMode: "file",
    });
    try {
      const job = await postForm(
        tool.endpoint!,
        form,
        (ratio) => setProgress(ratio >= 1 ? 1 : ratio),
        controller.signal,
      );
      trackConversionSuccess({
        attemptId,
        jobId: job.job_id,
        tool,
        fileCount: inputFileCount,
        outputSizeBytes: job.size_bytes,
        outputKind: resolveOutputKind(job.meta.output_kind),
      });
      setResult(job);
    } catch (err) {
      if (err instanceof ApiError && err.code === "aborted") {
        return;
      }
      trackConversionFailure({
        attemptId,
        tool,
        fileCount: inputFileCount,
        errorCode: err instanceof ApiError ? err.code : "processing_failed",
        failureSource: "server",
        httpStatus: err instanceof ApiError ? err.status : 0,
      });
      setError(err instanceof ApiError ? err.message : "We couldn't sign that PDF.");
    } finally {
      setSubmitting(false);
      setProgress(null);
      abortRef.current = null;
    }
  }

  function resetAll() {
    abortRef.current?.abort();
    previewAbortRef.current?.abort();
    stateRevRef.current += 1;
    setPdfFile(null);
    setPreviews({});
    setPlacements([]);
    setResult(null);
    setError(null);
    setProgress(null);
  }

  if (result) {
    return <ResultPanel result={result} tool={tool} onReset={resetAll} />;
  }

  const activePreview = previews[currentPage];
  const pagePlacements = placements.filter((p) => p.page === currentPage);
  const selectedPlacement = placements.find((p) => p.id === selectedId);

  return (
    <div className="space-y-5">
      {!pdfFile ? (
        <Dropzone
          accept={tool.accept}
          multiple={false}
          title={tool.selectLabel}
          hint={`${tool.dropLabel}. Up to ${limits.max_file_size_mb} MB per file.`}
          onFiles={onPdfFiles}
        />
      ) : (
        <>
          <div className="rounded-3xl border border-line bg-white p-5 shadow-card space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-semibold text-ink">1. Create or upload your signature</h2>
                <p className="text-xs text-muted">Visual signature only (not a cryptographic X.509 certificate).</p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setSigMode("draw")}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold",
                    focusRing,
                    sigMode === "draw" ? "border-primary bg-primary-soft text-primary" : "border-line text-ink",
                  )}
                >
                  <PenTool className="h-3.5 w-3.5" /> Draw
                </button>
                <button
                  type="button"
                  onClick={() => setSigMode("upload")}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold",
                    focusRing,
                    sigMode === "upload" ? "border-primary bg-primary-soft text-primary" : "border-line text-ink",
                  )}
                >
                  <Upload className="h-3.5 w-3.5" /> Upload PNG/JPG
                </button>
              </div>
            </div>

            {sigMode === "draw" ? (
              <div className="space-y-2">
                <canvas
                  ref={canvasRef}
                  width={480}
                  height={160}
                  role="img"
                  aria-label="Signature drawing pad"
                  onPointerDown={onPointerDownCanvas}
                  onPointerMove={onPointerMoveCanvas}
                  onPointerUp={onPointerUpCanvas}
                  onPointerCancel={onPointerUpCanvas}
                  className="h-36 w-full touch-none rounded-2xl border border-dashed border-line bg-paper/40 cursor-crosshair"
                />
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs text-muted">
                    <span>Ink:</span>
                    {["#0F172A", "#0C5F5A", "#1D4ED8"].map((c) => (
                      <button
                        key={c}
                        type="button"
                        aria-label={`Ink color ${c}`}
                        onClick={() => setInkColor(c)}
                        className={cn("h-5 w-5 rounded-full border", inkColor === c ? "ring-2 ring-primary ring-offset-1" : "border-line")}
                        style={{ backgroundColor: c }}
                      />
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={clearCanvas}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-muted hover:text-ink"
                  >
                    <Eraser className="h-3.5 w-3.5" /> Clear pad
                  </button>
                </div>
              </div>
            ) : (
              <input
                type="file"
                aria-label="Upload signature image (PNG or JPG)"
                accept="image/png,image/jpeg,.png,.jpg,.jpeg"
                onChange={(e) => void onUploadSignature(e.target.files?.[0] ?? null)}
                className="block w-full text-sm text-muted file:mr-3 file:rounded-lg file:border-0 file:bg-primary-soft file:px-3 file:py-2 file:text-sm file:font-semibold file:text-primary"
              />
            )}
          </div>

          <div className="rounded-3xl border border-line bg-white p-5 shadow-card space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Button type="button" size="md" onClick={placeSignatureOnCurrentPage} disabled={!sigUrl}>
                  <Plus className="h-4 w-4" /> Place signature on page {currentPage}
                </Button>
                <button type="button" onClick={resetAll} className="text-xs font-semibold text-muted hover:text-ink">
                  Change PDF
                </button>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <button
                  type="button"
                  disabled={currentPage <= 1 || loadingPreview}
                  onClick={() => void goToPage(currentPage - 1)}
                  className="rounded-lg border border-line p-1.5 disabled:opacity-40"
                  aria-label="Previous page"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <span className="text-xs font-medium text-ink">
                  Page {currentPage} of {pageCount}
                </span>
                <button
                  type="button"
                  disabled={currentPage >= pageCount || loadingPreview}
                  onClick={() => void goToPage(currentPage + 1)}
                  className="rounded-lg border border-line p-1.5 disabled:opacity-40"
                  aria-label="Next page"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            {selectedPlacement && selectedPlacement.page === currentPage && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-paper px-3 py-2 text-xs">
                <label className="flex items-center gap-2 font-medium text-ink">
                  Signature size:
                  <input
                    type="range"
                    min={0.1}
                    max={0.6}
                    step={0.02}
                    value={selectedPlacement.width}
                    onChange={(e) => {
                      const nextW = Number(e.target.value);
                      const ratio = nextW / selectedPlacement.width;
                      setPlacements((prev) =>
                        prev.map((p) =>
                          p.id === selectedPlacement.id
                            ? {
                                ...p,
                                width: nextW,
                                height: Math.min(0.6, p.height * ratio),
                                x: Math.min(p.x, 1 - nextW),
                              }
                            : p,
                        ),
                      );
                    }}
                    className="accent-primary"
                  />
                </label>
                <button
                  type="button"
                  onClick={() => {
                    stateRevRef.current += 1;
                    setPlacements((prev) => prev.filter((p) => p.id !== selectedPlacement.id));
                    setSelectedId(null);
                  }}
                  className="inline-flex items-center gap-1 font-semibold text-danger"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Remove
                </button>
              </div>
            )}

            <div className="relative mx-auto max-w-xl overflow-hidden rounded-xl border border-line bg-paper/40">
              {loadingPreview || !activePreview ? (
                <div className="flex h-80 items-center justify-center text-sm text-muted">
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Loading page preview…
                </div>
              ) : (
                <div ref={stageRef} className="relative select-none">
                  <img src={activePreview.image} alt={`Page ${currentPage}`} className="block w-full h-auto" draggable={false} />
                  {pagePlacements.map((p) => (
                    <div
                      key={p.id}
                      onPointerDown={(e) => {
                        e.stopPropagation();
                        setSelectedId(p.id);
                        dragRef.current = {
                          id: p.id,
                          startX: e.clientX,
                          startY: e.clientY,
                          origX: p.x,
                          origY: p.y,
                        };
                      }}
                      className={cn(
                        "absolute cursor-move touch-none rounded border-2 p-0.5",
                        selectedId === p.id ? "border-primary bg-primary/5" : "border-dashed border-primary/60",
                      )}
                      style={{
                        left: `${p.x * 100}%`,
                        top: `${p.y * 100}%`,
                        width: `${p.width * 100}%`,
                        height: `${p.height * 100}%`,
                      }}
                    >
                      {sigUrl && <img src={sigUrl} alt="Placed signature" className="h-full w-full object-contain pointer-events-none" />}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {error && (
            <div role="alert" className="flex gap-3 rounded-2xl border border-danger/20 bg-danger-soft px-4 py-3 text-sm text-danger">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <p>{error}</p>
            </div>
          )}

          {submitting && (
            <div className="rounded-2xl border border-line bg-white px-4 py-3" aria-live="polite">
              <div className="flex items-center justify-between gap-3 text-sm">
                <p className="font-medium text-ink">
                  {progress !== null && progress < 1
                    ? `Uploading ${Math.round(progress * 100)}%`
                    : tool.processingLabel}
                </p>
                {progress !== null && progress < 1 && (
                  <button
                    type="button"
                    className={cn("text-sm font-semibold text-primary", focusRing)}
                    onClick={() => abortRef.current?.abort()}
                  >
                    Cancel
                  </button>
                )}
              </div>
            </div>
          )}

          <Button type="button" size="lg" disabled={submitting || placements.length === 0} onClick={onSubmit} className="w-full sm:w-auto">
            {submitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            {submitting ? tool.processingLabel : tool.actionLabel}
          </Button>
        </>
      )}
    </div>
  );
}
