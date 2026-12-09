"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AlertCircle, ChevronLeft, ChevronRight, Highlighter, ImagePlus, Loader2, Trash2, Type } from "lucide-react";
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

type TextBlock = {
  text: string;
  x: number;
  y: number;
  w: number;
  h: number;
  font_size: number;
};

type PagePreview = {
  page: number;
  page_count: number;
  width: number;
  height: number;
  image: string;
  text_blocks: TextBlock[];
};

type EditItem =
  | { id: string; type: "text"; page: number; x: number; y: number; width: number; height: number; text: string; font_size: number; color: string }
  | { id: string; type: "replace_text"; page: number; x: number; y: number; width: number; height: number; text: string; font_size: number; color: string }
  | { id: string; type: "rect"; page: number; x: number; y: number; width: number; height: number; color: string; opacity: number; filled: boolean }
  | { id: string; type: "image"; page: number; x: number; y: number; width: number; height: number; image_index: number; previewUrl: string };

async function fetchEditPreview(file: File, page: number, signal?: AbortSignal): Promise<PagePreview> {
  const form = new FormData();
  form.append("files", file, file.name);
  form.set("page", String(page));
  form.set("include_text", "true");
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

export function EditPdfWorkspace({ tool }: { tool: ToolDefinition }) {
  const limits = useLimits();
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [previews, setPreviews] = useState<Record<number, PagePreview>>({});
  const [pageCount, setPageCount] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);
  const [loadingPreview, setLoadingPreview] = useState(false);

  const [items, setItems] = useState<EditItem[]>([]);
  const [uploadedImages, setUploadedImages] = useState<File[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showTextBlocks, setShowTextBlocks] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<JobResult | null>(null);

  const stageRef = useRef<HTMLDivElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const previewAbortRef = useRef<AbortController | null>(null);
  const objectUrlsRef = useRef<string[]>([]);
  const dragRef = useRef<{ id: string; startX: number; startY: number; origX: number; origY: number } | null>(null);
  const stateRevRef = useRef(0);

  const revokePreviewUrls = useCallback(() => {
    for (const url of objectUrlsRef.current) {
      URL.revokeObjectURL(url);
    }
    objectUrlsRef.current = [];
  }, []);

  useEffect(() => () => revokePreviewUrls(), [revokePreviewUrls]);

  const loadPage = useCallback(
    async (file: File, page: number) => {
      previewAbortRef.current?.abort();
      const controller = new AbortController();
      previewAbortRef.current = controller;
      setLoadingPreview(true);
      setError(null);
      try {
        const data = await fetchEditPreview(file, page, controller.signal);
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
    revokePreviewUrls();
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
    setItems([]);
    setUploadedImages([]);
    setSelectedId(null);
    setResult(null);
    await loadPage(file, 1);
  }

  async function goToPage(nextPage: number) {
    if (!pdfFile || nextPage < 1 || nextPage > pageCount) return;
    setCurrentPage(nextPage);
    setSelectedId(null);
    if (!previews[nextPage]) {
      await loadPage(pdfFile, nextPage);
    }
  }

  function addTextBox() {
    if (items.length >= 200) {
      trackConversionFailure({
        attemptId: `client:${tool.slug}:rev${stateRevRef.current}:too_many_operations`,
        tool,
        fileCount: 1,
        errorCode: "too_many_operations",
        failureSource: "client",
        httpStatus: 0,
      });
      setError("Too many edit elements (maximum 200 per task).");
      return;
    }
    stateRevRef.current += 1;
    const id = crypto.randomUUID();
    setItems((prev) => [
      ...prev,
      {
        id,
        type: "text",
        page: currentPage,
        x: 0.1,
        y: 0.15,
        width: 0.4,
        height: 0.08,
        text: "New text",
        font_size: 14,
        color: "#132421",
      },
    ]);
    setSelectedId(id);
  }

  function addHighlightBox() {
    if (items.length >= 200) {
      trackConversionFailure({
        attemptId: `client:${tool.slug}:rev${stateRevRef.current}:too_many_operations`,
        tool,
        fileCount: 1,
        errorCode: "too_many_operations",
        failureSource: "client",
        httpStatus: 0,
      });
      setError("Too many edit elements (maximum 200 per task).");
      return;
    }
    stateRevRef.current += 1;
    const id = crypto.randomUUID();
    setItems((prev) => [
      ...prev,
      {
        id,
        type: "rect",
        page: currentPage,
        x: 0.12,
        y: 0.25,
        width: 0.35,
        height: 0.06,
        color: "#FDE047",
        opacity: 0.35,
        filled: true,
      },
    ]);
    setSelectedId(id);
  }

  async function onAddImage(file: File | null) {
    if (!file || !pdfFile) return;
    if (items.length >= 200) {
      trackConversionFailure({
        attemptId: crypto.randomUUID(),
        tool,
        fileCount: 1,
        errorCode: "too_many_operations",
        failureSource: "client",
        httpStatus: 0,
      });
      setError("Too many edit elements (maximum 200 per task).");
      return;
    }
    const activeIndices = new Set(items.flatMap((it) => (it.type === "image" ? [it.image_index] : [])));
    const activeFiles = [...activeIndices].map((idx) => uploadedImages[idx]).filter((f): f is File => Boolean(f));
    const maxOverlay = Math.max(0, limits.max_files - 1);
    if (activeFiles.length >= maxOverlay) {
      trackConversionFailure({
        attemptId: crypto.randomUUID(),
        tool,
        fileCount: 1,
        errorCode: "too_many_files",
        failureSource: "client",
        httpStatus: 0,
      });
      setError(`You can upload up to ${limits.max_files} files in total (1 PDF and up to ${maxOverlay} images).`);
      return;
    }
    const existingBytes = pdfFile.size + activeFiles.reduce((sum, f) => sum + f.size, 0);
    const overlayErr = validateOverlayImageDetailed(file, limits, existingBytes);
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
    const previewUrl = URL.createObjectURL(file);
    try {
      await new Promise<void>((resolve, reject) => {
        const img = new Image();
        img.onload = () => {
          if (img.naturalWidth * img.naturalHeight > maxPixels) {
            reject(Object.assign(new Error(`“${file.name}” is too large to process.`), { code: "image_too_large" }));
            return;
          }
          resolve();
        };
        img.onerror = () =>
          reject(
            Object.assign(new Error(`“${file.name}” is damaged or isn't a supported image.`), {
              code: "invalid_image",
            }),
          );
        img.src = previewUrl;
      });
    } catch (err) {
      URL.revokeObjectURL(previewUrl);
      const code =
        err && typeof err === "object" && "code" in err && typeof (err as { code?: unknown }).code === "string"
          ? (err as { code: string }).code
          : "invalid_image";
      trackConversionFailure({
        attemptId: crypto.randomUUID(),
        tool,
        fileCount: 1,
        errorCode: code,
        failureSource: "client",
        httpStatus: 0,
      });
      setError(err instanceof Error ? err.message : "Unsupported image.");
      return;
    }
    stateRevRef.current += 1;
    setError(null);
    trackFileUpload({
      uploadId: crypto.randomUUID(),
      tool,
      fileCount: 1,
      totalSizeBytes: file.size,
      uploadRole: "overlay",
    });
    objectUrlsRef.current.push(previewUrl);
    const idx = uploadedImages.length;
    setUploadedImages((prev) => [...prev, file]);
    const id = crypto.randomUUID();
    setItems((prev) => [
      ...prev,
      {
        id,
        type: "image",
        page: currentPage,
        x: 0.2,
        y: 0.3,
        width: 0.25,
        height: 0.15,
        image_index: idx,
        previewUrl,
      },
    ]);
    setSelectedId(id);
  }

  function replaceBlock(block: TextBlock) {
    if (items.length >= 200) {
      trackConversionFailure({
        attemptId: `client:${tool.slug}:rev${stateRevRef.current}:too_many_operations`,
        tool,
        fileCount: 1,
        errorCode: "too_many_operations",
        failureSource: "client",
        httpStatus: 0,
      });
      setError("Too many edit elements (maximum 200 per task).");
      return;
    }
    stateRevRef.current += 1;
    const id = crypto.randomUUID();
    setItems((prev) => [
      ...prev,
      {
        id,
        type: "replace_text",
        page: currentPage,
        x: block.x,
        y: block.y,
        width: Math.max(0.15, block.w),
        height: Math.max(0.03, block.h),
        text: block.text,
        font_size: Math.round(block.font_size),
        color: "#132421",
      },
    ]);
    setSelectedId(id);
    setShowTextBlocks(false);
  }

  useEffect(() => {
    function onMove(e: PointerEvent) {
      const drag = dragRef.current;
      const stage = stageRef.current;
      if (!drag || !stage) return;
      const rect = stage.getBoundingClientRect();
      const dx = (e.clientX - drag.startX) / rect.width;
      const dy = (e.clientY - drag.startY) / rect.height;
      setItems((prev) =>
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
    if (submitting || !pdfFile) return;
    if (items.length === 0) {
      trackConversionFailure({
        attemptId: `client:${tool.slug}:rev${stateRevRef.current}:invalid_option`,
        tool,
        fileCount: 1,
        errorCode: "invalid_option",
        failureSource: "client",
        httpStatus: 0,
      });
      setError("Add at least one edit before saving.");
      return;
    }
    if (items.length > 200) {
      trackConversionFailure({
        attemptId: `client:${tool.slug}:rev${stateRevRef.current}:too_many_operations`,
        tool,
        fileCount: 1,
        errorCode: "too_many_operations",
        failureSource: "client",
        httpStatus: 0,
      });
      setError("Too many edit elements (maximum 200 per task).");
      return;
    }
    const indexMap = new Map<number, number>();
    const activeImages: File[] = [];
    for (const item of items) {
      if (item.type === "image" && !indexMap.has(item.image_index)) {
        const imgFile = uploadedImages[item.image_index];
        if (!imgFile) {
          trackConversionFailure({
            attemptId: `client:${tool.slug}:rev${stateRevRef.current}:invalid_option`,
            tool,
            fileCount: 1 + activeImages.length,
            errorCode: "invalid_option",
            failureSource: "client",
            httpStatus: 0,
          });
          setError("Referenced image upload is missing.");
          return;
        }
        indexMap.set(item.image_index, activeImages.length);
        activeImages.push(imgFile);
      }
    }
    const maxOverlay = Math.max(0, limits.max_files - 1);
    if (activeImages.length > maxOverlay) {
      trackConversionFailure({
        attemptId: `client:${tool.slug}:rev${stateRevRef.current}:too_many_files`,
        tool,
        fileCount: 1 + activeImages.length,
        errorCode: "too_many_files",
        failureSource: "client",
        httpStatus: 0,
      });
      setError(`You can upload up to ${limits.max_files} files in total (1 PDF and up to ${maxOverlay} images).`);
      return;
    }
    let runningBytes = pdfFile.size;
    for (const img of activeImages) {
      const overlayErr = validateOverlayImageDetailed(img, limits, runningBytes);
      if (overlayErr) {
        trackConversionFailure({
          attemptId: `client:${tool.slug}:rev${stateRevRef.current}:${overlayErr.code}`,
          tool,
          fileCount: 1 + activeImages.length,
          errorCode: overlayErr.code,
          failureSource: "client",
          httpStatus: 0,
        });
        setError(overlayErr.message);
        return;
      }
      runningBytes += img.size;
    }
    setSubmitting(true);
    setProgress(0);
    setError(null);
    const controller = new AbortController();
    abortRef.current = controller;
    const form = new FormData();
    form.append("files", pdfFile, pdfFile.name);
    for (const img of activeImages) {
      form.append("images", img, img.name);
    }
    form.set(
      "operations",
      JSON.stringify(
        items.map((item) => {
          if (item.type === "image") {
            return {
              type: item.type,
              page: item.page,
              x: item.x,
              y: item.y,
              width: item.width,
              height: item.height,
              image_index: indexMap.get(item.image_index) ?? 0,
            };
          }
          const { id: _id, ...rest } = item;
          if (rest.type === "text" || rest.type === "replace_text") {
            return { ...rest, font_size: Math.max(6, Math.min(72, Number(rest.font_size) || 12)) };
          }
          return rest;
        }),
      ),
    );
    const attemptId = crypto.randomUUID();
    const inputFileCount = 1 + activeImages.length;
    trackConversionStart({
      attemptId,
      tool,
      fileCount: inputFileCount,
      totalSizeBytes: runningBytes,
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
      setError(err instanceof ApiError ? err.message : "We couldn't save edits to that PDF.");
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
    revokePreviewUrls();
    setPdfFile(null);
    setPreviews({});
    setItems([]);
    setUploadedImages([]);
    setSelectedId(null);
    setResult(null);
    setError(null);
    setProgress(null);
  }

  if (result) {
    return <ResultPanel result={result} tool={tool} onReset={resetAll} />;
  }

  const activePreview = previews[currentPage];
  const pageItems = items.filter((item) => item.page === currentPage);
  const selectedItem = items.find((item) => item.id === selectedId);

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
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-2">
                <Button type="button" size="md" variant="secondary" onClick={addTextBox}>
                  <Type className="h-4 w-4" /> Add Text
                </Button>
                <Button type="button" size="md" variant="secondary" onClick={addHighlightBox}>
                  <Highlighter className="h-4 w-4" /> Add Highlight
                </Button>
                <Button type="button" size="md" variant="secondary" onClick={() => imageInputRef.current?.click()}>
                  <ImagePlus className="h-4 w-4" /> Add Image
                </Button>
                <input
                  ref={imageInputRef}
                  type="file"
                  aria-label="Upload image to place on PDF"
                  className="sr-only"
                  accept="image/png,image/jpeg,.png,.jpg,.jpeg"
                  onChange={(e) => {
                    void onAddImage(e.target.files?.[0] ?? null);
                    e.target.value = "";
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowTextBlocks((v) => !v)}
                  className={cn(
                    "rounded-xl border px-3 py-1.5 text-xs font-semibold",
                    focusRing,
                    showTextBlocks ? "border-primary bg-primary-soft text-primary" : "border-line text-ink",
                  )}
                >
                  {showTextBlocks ? "Hide PDF text" : "Edit existing text"}
                </button>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <button type="button" onClick={resetAll} className="mr-2 text-xs font-semibold text-muted hover:text-ink">
                  Change PDF
                </button>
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

            {showTextBlocks && activePreview && activePreview.text_blocks.length === 0 && (
              <p className="rounded-xl bg-paper px-3 py-2 text-xs text-muted">
                No selectable text found on this page (it may be a scanned image). Use Add Text or run OCR PDF first.
              </p>
            )}

            {selectedItem && selectedItem.page === currentPage && (
              <div className="flex flex-wrap items-center gap-3 rounded-xl bg-paper p-3 text-xs">
                {(selectedItem.type === "text" || selectedItem.type === "replace_text") && (
                  <>
                    <input
                      value={selectedItem.text}
                      onChange={(e) =>
                        setItems((prev) =>
                          prev.map((it) => (it.id === selectedItem.id ? { ...it, text: e.target.value } : it)),
                        )
                      }
                      className="h-9 flex-1 min-w-[10rem] rounded-lg border border-line bg-white px-2.5 text-sm text-ink"
                      aria-label="Edit text content"
                    />
                    <label className="flex items-center gap-1.5">
                      Size
                      <input
                        type="number"
                        min={6}
                        max={72}
                        value={selectedItem.font_size}
                        onChange={(e) =>
                          setItems((prev) =>
                            prev.map((it) =>
                              it.id === selectedItem.id ? { ...it, font_size: Number(e.target.value) || 12 } : it,
                            ),
                          )
                        }
                        className="h-9 w-16 rounded-lg border border-line bg-white px-2 text-sm"
                      />
                    </label>
                    <input
                      type="color"
                      value={selectedItem.color}
                      onChange={(e) =>
                        setItems((prev) =>
                          prev.map((it) => (it.id === selectedItem.id ? { ...it, color: e.target.value } : it)),
                        )
                      }
                      className="h-9 w-10 rounded-lg border border-line bg-white p-0.5"
                      aria-label="Text color"
                    />
                  </>
                )}
                <label className="flex items-center gap-1.5">
                  Width
                  <input
                    type="range"
                    min={0.08}
                    max={0.9}
                    step={0.02}
                    value={selectedItem.width}
                    onChange={(e) => {
                      const nextW = Number(e.target.value);
                      setItems((prev) =>
                        prev.map((it) =>
                          it.id === selectedItem.id ? { ...it, width: nextW, x: Math.min(it.x, 1 - nextW) } : it,
                        ),
                      );
                    }}
                    className="accent-primary"
                  />
                </label>
                <label className="flex items-center gap-1.5">
                  Height
                  <input
                    type="range"
                    min={0.03}
                    max={0.9}
                    step={0.02}
                    value={selectedItem.height}
                    onChange={(e) => {
                      const nextH = Number(e.target.value);
                      setItems((prev) =>
                        prev.map((it) =>
                          it.id === selectedItem.id ? { ...it, height: nextH, y: Math.min(it.y, 1 - nextH) } : it,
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
                    setItems((prev) => prev.filter((it) => it.id !== selectedItem.id));
                    setSelectedId(null);
                  }}
                  className="ml-auto inline-flex items-center gap-1 font-semibold text-danger"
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
                  {showTextBlocks &&
                    activePreview.text_blocks.map((block, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => replaceBlock(block)}
                        title={`Click to edit: ${block.text}`}
                        className="absolute border border-primary/70 bg-primary/10 hover:bg-primary/25 transition-colors"
                        style={{
                          left: `${block.x * 100}%`,
                          top: `${block.y * 100}%`,
                          width: `${block.w * 100}%`,
                          height: `${block.h * 100}%`,
                        }}
                      />
                    ))}
                  {pageItems.map((item) => (
                    <div
                      key={item.id}
                      onPointerDown={(e) => {
                        e.stopPropagation();
                        setSelectedId(item.id);
                        dragRef.current = {
                          id: item.id,
                          startX: e.clientX,
                          startY: e.clientY,
                          origX: item.x,
                          origY: item.y,
                        };
                      }}
                      className={cn(
                        "absolute cursor-move touch-none rounded border-2",
                        selectedId === item.id ? "border-primary" : "border-dashed border-primary/60",
                        item.type === "replace_text" && "bg-white/95",
                      )}
                      style={{
                        left: `${item.x * 100}%`,
                        top: `${item.y * 100}%`,
                        width: `${item.width * 100}%`,
                        height: `${item.height * 100}%`,
                        backgroundColor: item.type === "rect" ? item.color : undefined,
                        opacity: item.type === "rect" ? item.opacity + 0.25 : 1,
                      }}
                    >
                      {(item.type === "text" || item.type === "replace_text") && (
                        <span
                          className="block truncate px-1 leading-tight"
                          style={{ color: item.color, fontSize: `${Math.max(10, item.font_size * 0.85)}px` }}
                        >
                          {item.text}
                        </span>
                      )}
                      {item.type === "image" && (
                        <img src={item.previewUrl} alt="Added element" className="h-full w-full object-contain pointer-events-none" />
                      )}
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

          <Button type="button" size="lg" disabled={submitting || items.length === 0} onClick={onSubmit} className="w-full sm:w-auto">
            {submitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            {submitting ? tool.processingLabel : tool.actionLabel}
          </Button>
        </>
      )}
    </div>
  );
}
