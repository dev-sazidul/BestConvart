import { defaultLimits, type Limits } from "@/lib/api";
import type { ToolDefinition } from "@/lib/tools";

export type ValidationErrorCode =
  | "empty_upload"
  | "unsupported_type"
  | "invalid_pdf"
  | "invalid_image"
  | "image_too_large"
  | "file_too_large"
  | "total_too_large"
  | "too_many_files"
  | "too_few_files"
  | "too_many_pages"
  | "invalid_range"
  | "invalid_url"
  | "invalid_password"
  | "authorization_required"
  | "invalid_option"
  | "too_many_operations"
  | "unreadable_file";

export type ValidationFailure = {
  code: ValidationErrorCode;
  message: string;
};

export type ToolOptions = {
  splitMode: "ranges" | "pages" | "interval";
  ranges: string;
  interval: string;
  separate: boolean;
  quality: "high" | "medium" | "low";
  angle: 90 | 180 | 270;
  pageMode: "all" | "custom";
  pages: string;
  dpi: 96 | 150 | 200;
  pageSize: "fit" | "a4" | "letter";
  orientation: "portrait" | "landscape";
  margin: "none" | "small" | "medium";
  slideMode: "editable" | "image";
  pdfaLevel: "1b" | "2b" | "3b";
  htmlSource: "file" | "url";
  htmlUrl: string;
  // Protect / Unlock PDF
  password: string;
  ownerPassword: string;
  allowPrint: boolean;
  allowCopy: boolean;
  allowModify: boolean;
  unlockAuthorized: boolean;
  // Page Numbers
  numberPosition: "bottom-center" | "bottom-left" | "bottom-right" | "top-center" | "top-left" | "top-right";
  numberFormat: "number" | "page_of_total" | "page_n" | "page_n_of_total";
  startNumber: string;
  fontName: "helv" | "tiro" | "cour";
  fontSize: string;
  color: string;
  // Watermark PDF
  watermarkMode: "text" | "image";
  watermarkText: string;
  watermarkFontSize: string;
  watermarkPosition: "center" | "top-left" | "top-center" | "top-right" | "bottom-left" | "bottom-center" | "bottom-right" | "tile";
  watermarkOpacity: string;
  watermarkRotation: string;
  watermarkScale: string;
  watermarkImage: File | null;
  // OCR PDF
  ocrLanguage: string;
  ocrDpi: 150 | 200;
};

export const defaultOptions: ToolOptions = {
  splitMode: "ranges",
  ranges: "",
  interval: "1",
  separate: false,
  quality: "medium",
  angle: 90,
  pageMode: "all",
  pages: "",
  dpi: 150,
  pageSize: "fit",
  orientation: "portrait",
  margin: "small",
  slideMode: "editable",
  pdfaLevel: "2b",
  htmlSource: "file",
  htmlUrl: "",
  password: "",
  ownerPassword: "",
  allowPrint: true,
  allowCopy: true,
  allowModify: false,
  unlockAuthorized: false,
  numberPosition: "bottom-center",
  numberFormat: "page_n_of_total",
  startNumber: "1",
  fontName: "helv",
  fontSize: "11",
  color: "#334155",
  watermarkMode: "text",
  watermarkText: "CONFIDENTIAL",
  watermarkFontSize: "48",
  watermarkPosition: "center",
  watermarkOpacity: "0.25",
  watermarkRotation: "-45",
  watermarkScale: "0.35",
  watermarkImage: null,
  ocrLanguage: "eng",
  ocrDpi: 150,
};

const PAGE_TOKEN = /^\d+(-\d+)?$/;
const OVERLAY_ACCEPT = ["image/png", "image/jpeg", ".png", ".jpg", ".jpeg"];

const PDF_SLUGS = new Set([
  "merge-pdf",
  "split-pdf",
  "compress-pdf",
  "rotate-pdf",
  "pdf-to-jpg",
  "pdf-to-word",
  "pdf-to-excel",
  "pdf-to-powerpoint",
  "pdf-to-pdfa",
  "edit-pdf",
  "watermark-pdf",
  "page-numbers",
  "repair-pdf",
  "ocr-pdf",
  "protect-pdf",
  "unlock-pdf",
  "sign-pdf",
]);

const CONTENT_SLUGS = new Set([
  ...PDF_SLUGS,
  "jpg-to-pdf",
  "word-to-pdf",
  "excel-to-pdf",
  "powerpoint-to-pdf",
  "html-to-pdf",
]);

export function unsupportedFileMessage(name: string, tool: ToolDefinition): string {
  if (tool.slug === "jpg-to-pdf") {
    return `“${name}” isn't a JPG or JPEG file. Only .jpg and .jpeg images can be added.`;
  }
  if (tool.slug === "word-to-pdf") {
    return `“${name}” isn't a Word file. Only .doc and .docx documents can be added.`;
  }
  if (tool.slug === "excel-to-pdf") {
    return `“${name}” isn't an Excel file. Only .xls and .xlsx spreadsheets can be added.`;
  }
  if (tool.slug === "powerpoint-to-pdf") {
    return `“${name}” isn't a PowerPoint file. Only .ppt and .pptx decks can be added.`;
  }
  if (tool.slug === "html-to-pdf") {
    return `“${name}” isn't an HTML file. Only .html and .htm files can be added.`;
  }
  if (tool.accept.includes("application/pdf") || tool.accept.includes(".pdf")) {
    return `“${name}” isn't a PDF.`;
  }
  return `“${name}” isn't a ${tool.acceptLabel} file.`;
}

export function fileCap(tool: ToolDefinition, limits: Limits): number {
  if (tool.slug === "jpg-to-pdf") {
    return Math.min(tool.maxFiles, limits.max_files, limits.max_pages);
  }
  return Math.min(tool.maxFiles, limits.max_files);
}

function readHead(file: File, bytes: number): Promise<Uint8Array> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(new Uint8Array(reader.result as ArrayBuffer));
    reader.onerror = () => reject(reader.error ?? new Error("unreadable file"));
    reader.readAsArrayBuffer(file.slice(0, bytes));
  });
}

function startsWith(head: Uint8Array, magic: number[]): boolean {
  return magic.every((value, index) => head[index] === value);
}

const ZIP_MAGIC = [0x50, 0x4b, 0x03, 0x04];
const OLE_MAGIC = [0xd0, 0xcf, 0x11, 0xe0];
const PDF_MAGIC = [0x25, 0x50, 0x44, 0x46];
const PNG_MAGIC = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

function hasPdfHeader(head: Uint8Array, anywhereInHead = false): boolean {
  if (anywhereInHead) {
    for (let i = 0; i <= head.length - 4; i++) {
      if (head[i] === 0x25 && head[i + 1] === 0x50 && head[i + 2] === 0x44 && head[i + 3] === 0x46) {
        return true;
      }
    }
    return false;
  }
  let idx = 0;
  if (head.length >= 3 && head[0] === 0xef && head[1] === 0xbb && head[2] === 0xbf) {
    idx = 3;
  }
  while (idx < head.length && (head[idx] === 0x00 || head[idx] === 0x09 || head[idx] === 0x0a || head[idx] === 0x0d || head[idx] === 0x20)) {
    idx++;
  }
  return (
    idx + 4 <= head.length &&
    head[idx] === 0x25 &&
    head[idx + 1] === 0x50 &&
    head[idx + 2] === 0x44 &&
    head[idx + 3] === 0x46
  );
}

export function isJpegFile(file: File): Promise<boolean> {
  return readHead(file, 3)
    .then((head) => head.length >= 3 && head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff)
    .catch(() => false);
}

export function isOverlayImageFile(file: File): Promise<boolean> {
  return readHead(file, 8)
    .then(
      (head) =>
        (head.length >= 3 && head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff) ||
        (head.length >= 8 && startsWith(head, PNG_MAGIC)),
    )
    .catch(() => false);
}

export function validateOverlayImageDetailed(
  file: File,
  limits: Limits,
  existingTotalBytes = 0,
): ValidationFailure | null {
  if (!matchesAccept(file, OVERLAY_ACCEPT)) {
    return { code: "unsupported_type", message: `“${file.name}” needs to be a PNG or JPG image.` };
  }
  if (file.size <= 0) {
    return { code: "empty_upload", message: `“${file.name}” is empty.` };
  }
  const maxBytes = limits.max_file_size_mb * 1024 * 1024;
  if (file.size > maxBytes) {
    return {
      code: "file_too_large",
      message: `“${file.name}” is larger than the ${limits.max_file_size_mb} MB limit.`,
    };
  }
  const maxTotal = limits.max_total_size_mb * 1024 * 1024;
  if (existingTotalBytes + file.size > maxTotal) {
    return {
      code: "total_too_large",
      message: `Those files add up to more than ${limits.max_total_size_mb} MB.`,
    };
  }
  return null;
}

export function validateOverlayImage(file: File, limits: Limits, existingTotalBytes = 0): string | null {
  return validateOverlayImageDetailed(file, limits, existingTotalBytes)?.message ?? null;
}

export function needsContentCheck(slug: string): boolean {
  return CONTENT_SLUGS.has(slug);
}

export async function validateContentDetailed(
  file: File,
  tool: ToolDefinition,
): Promise<ValidationFailure | null> {
  if (!needsContentCheck(tool.slug)) return null;
  try {
    if (tool.slug === "jpg-to-pdf") {
      const head = await readHead(file, 3);
      const ok = head.length >= 3 && head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
      return ok ? null : { code: "invalid_image", message: unsupportedFileMessage(file.name, tool) };
    }
    if (PDF_SLUGS.has(tool.slug)) {
      const head = await readHead(file, 1024);
      const ok = hasPdfHeader(head, tool.slug === "repair-pdf");
      return ok ? null : { code: "invalid_pdf", message: unsupportedFileMessage(file.name, tool) };
    }
    const head = await readHead(file, tool.slug === "html-to-pdf" ? 512 : 8);
    const name = file.name.toLowerCase();
    let ok = true;
    if (tool.slug === "word-to-pdf") {
      ok = name.endsWith(".docx") ? startsWith(head, ZIP_MAGIC) : name.endsWith(".doc") && startsWith(head, OLE_MAGIC);
    } else if (tool.slug === "excel-to-pdf") {
      ok = name.endsWith(".xlsx") ? startsWith(head, ZIP_MAGIC) : name.endsWith(".xls") && startsWith(head, OLE_MAGIC);
    } else if (tool.slug === "powerpoint-to-pdf") {
      ok = name.endsWith(".pptx") ? startsWith(head, ZIP_MAGIC) : name.endsWith(".ppt") && startsWith(head, OLE_MAGIC);
    } else if (tool.slug === "html-to-pdf") {
      ok = looksLikeHtml(head);
    }
    return ok ? null : { code: "unsupported_type", message: unsupportedFileMessage(file.name, tool) };
  } catch {
    return { code: "unreadable_file", message: unsupportedFileMessage(file.name, tool) };
  }
}

export async function matchesContent(file: File, slug: string): Promise<boolean> {
  try {
    if (slug === "jpg-to-pdf") {
      const head = await readHead(file, 3);
      return head.length >= 3 && head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
    }
    if (PDF_SLUGS.has(slug)) {
      const head = await readHead(file, 1024);
      return hasPdfHeader(head, slug === "repair-pdf");
    }
    const head = await readHead(file, slug === "html-to-pdf" ? 512 : 8);
    const name = file.name.toLowerCase();
    if (slug === "word-to-pdf") {
      return name.endsWith(".docx") ? startsWith(head, ZIP_MAGIC) : name.endsWith(".doc") && startsWith(head, OLE_MAGIC);
    }
    if (slug === "excel-to-pdf") {
      return name.endsWith(".xlsx") ? startsWith(head, ZIP_MAGIC) : name.endsWith(".xls") && startsWith(head, OLE_MAGIC);
    }
    if (slug === "powerpoint-to-pdf") {
      return name.endsWith(".pptx") ? startsWith(head, ZIP_MAGIC) : name.endsWith(".ppt") && startsWith(head, OLE_MAGIC);
    }
    if (slug === "html-to-pdf") return looksLikeHtml(head);
    return true;
  } catch {
    return false;
  }
}

function looksLikeHtml(head: Uint8Array): boolean {
  if (
    startsWith(head, PDF_MAGIC) ||
    startsWith(head, ZIP_MAGIC) ||
    startsWith(head, OLE_MAGIC) ||
    startsWith(head, [0xff, 0xd8, 0xff]) ||
    startsWith(head, [0x89, 0x50, 0x4e, 0x47])
  ) {
    return false;
  }
  const utf16 =
    head.length >= 2 &&
    ((head[0] === 0xff && head[1] === 0xfe) || (head[0] === 0xfe && head[1] === 0xff));
  if (!utf16 && head.includes(0)) return false;
  const encoding = utf16 ? (head[0] === 0xfe ? "utf-16be" : "utf-16le") : "utf-8";
  const text = new TextDecoder(encoding, { fatal: false }).decode(head).toLowerCase();
  return /<(?:!doctype\b|[a-z][a-z0-9:-]*[\s>/])/.test(text);
}

export function matchesAccept(file: File, accept: string[]): boolean {
  const type = file.type.toLowerCase();
  if (type && accept.includes(type)) return true;
  const name = file.name.toLowerCase();
  if ((accept.includes("application/pdf") || accept.includes(".pdf")) && name.endsWith(".pdf")) return true;
  if (accept.includes("image/jpeg") && (type === "image/jpg" || type === "image/pjpeg" || /\.jpe?g$/.test(name))) {
    return true;
  }
  if (accept.includes("image/png") && name.endsWith(".png")) return true;
  const extension = name.match(/\.[a-z0-9]+$/)?.[0] ?? "";
  return Boolean(extension && accept.includes(extension));
}

export function validateHtmlUrl(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return "Enter a web address, including https://.";
  if (trimmed.length > 2000 || /[\s\\]/.test(trimmed)) return "Enter a public http or https address.";
  let url: URL;
  try {
    url = new URL(trimmed);
  } catch {
    return "Enter a full web address, such as https://example.com.";
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") return "Only http and https addresses can be converted.";
  if (url.username || url.password) return "That address isn't allowed.";
  const host = url.hostname.toLowerCase().replace(/^\[|\]$/g, "").replace(/\.$/, "");
  if (!host || host === "localhost" || host.endsWith(".local") || host.endsWith(".internal") || host.endsWith(".localhost")) {
    return "That address isn't allowed.";
  }
  if (host === "metadata.google.internal" || isBlockedAddress(host)) return "That address isn't allowed.";
  return null;
}

function isBlockedAddress(host: string): boolean {
  if (/^\d+$/.test(host)) {
    const value = Number(host);
    if (Number.isSafeInteger(value) && value >= 0 && value <= 0xffffffff) {
      host = `${(value >>> 24) & 255}.${(value >>> 16) & 255}.${(value >>> 8) & 255}.${value & 255}`;
    }
  }
  const match = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (!match) return host === "::1" || host.startsWith("fe80:") || host.startsWith("fc") || host.startsWith("fd");
  const parts = match.slice(1).map(Number);
  if (parts.some((part) => part > 255)) return true;
  const [a, b] = parts;
  if (a === 10 || a === 127 || a === 0) return true;
  if (a === 169 && b === 254) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 168) return true;
  if (a === 100 && b >= 64 && b <= 127) return true;
  if (a >= 240) return true;
  return false;
}

export function validatePageListDetailed(value: string, maxPages?: number): ValidationFailure | null {
  const cleaned = value.trim();
  if (!cleaned) return { code: "invalid_range", message: "Enter at least one page, such as 1-3 or 1,4,7-9." };
  if (cleaned.length > 2000) return { code: "invalid_range", message: "That page list is too long." };
  const parts = cleaned.split(",").map((part) => part.trim());
  if (parts.some((part) => part === "")) {
    return { code: "invalid_range", message: "There's an empty entry in the page list. Use a format like 1-3,5." };
  }
  for (const part of parts) {
    if (!PAGE_TOKEN.test(part)) {
      return { code: "invalid_range", message: `“${part}” isn't a valid page or range. Use numbers like 1-3,5.` };
    }
    if (part.includes("-")) {
      const [start, end] = part.split("-").map(Number);
      if (start < 1 || end < 1) return { code: "invalid_range", message: "Page numbers start at 1." };
      if (end < start) {
        return { code: "invalid_range", message: `Range ${part} goes backwards. Put the smaller page first.` };
      }
      if (maxPages && (start > maxPages || end > maxPages)) {
        return { code: "too_many_pages", message: `Page numbers cannot exceed the ${maxPages}-page limit.` };
      }
    } else {
      const num = Number(part);
      if (num < 1) return { code: "invalid_range", message: "Page numbers start at 1." };
      if (maxPages && num > maxPages) {
        return { code: "too_many_pages", message: `Page numbers cannot exceed the ${maxPages}-page limit.` };
      }
    }
  }
  return null;
}

export function validatePageList(value: string, maxPages?: number): string | null {
  return validatePageListDetailed(value, maxPages)?.message ?? null;
}

function validateSplitRangesDetailed(
  value: string,
  separate: boolean,
  maxPages: number,
): ValidationFailure | null {
  const syntaxError = validatePageListDetailed(value, maxPages);
  if (syntaxError) return syntaxError;
  if (!separate) return null;

  const seen = new Set<string>();
  let total = 0;
  for (const raw of value.trim().split(",")) {
    const part = raw.trim();
    const [start, end] = part.includes("-") ? part.split("-").map(Number) : [Number(part), Number(part)];
    const key = `${start}-${end}`;
    if (seen.has(key)) continue;
    seen.add(key);
    total += end - start + 1;
    if (total > maxPages) {
      return {
        code: "too_many_pages",
        message: `Those ranges add up to ${total} pages. The limit is ${maxPages} pages in total.`,
      };
    }
  }
  return null;
}

export function validateIncomingFilesDetailed(
  incoming: File[],
  current: File[],
  tool: ToolDefinition,
  limits: Limits,
): { accepted: File[]; error: string | null; errorCode: ValidationErrorCode | null } {
  const max = fileCap(tool, limits);
  const maxBytes = limits.max_file_size_mb * 1024 * 1024;
  const maxTotal = limits.max_total_size_mb * 1024 * 1024;
  if (current.length >= max) {
    return { accepted: [], error: `You can add up to ${max} files.`, errorCode: "too_many_files" };
  }
  const accepted: File[] = [];
  let failure: ValidationFailure | null = null;
  let total = current.reduce((sum, file) => sum + file.size, 0);
  for (const file of incoming) {
    if (!matchesAccept(file, tool.accept)) {
      failure ??= { code: "unsupported_type", message: unsupportedFileMessage(file.name, tool) };
      continue;
    }
    if (current.length + accepted.length >= max) {
      failure ??= { code: "too_many_files", message: `You can add up to ${max} files.` };
      break;
    }
    if (file.size <= 0) {
      failure ??= { code: "empty_upload", message: `“${file.name}” is empty.` };
      continue;
    }
    if (file.size > maxBytes) {
      failure ??= {
        code: "file_too_large",
        message: `“${file.name}” is larger than the ${limits.max_file_size_mb} MB limit.`,
      };
      continue;
    }
    if (total + file.size > maxTotal) {
      failure ??= {
        code: "total_too_large",
        message: `Those files add up to more than ${limits.max_total_size_mb} MB.`,
      };
      continue;
    }
    total += file.size;
    accepted.push(file);
  }
  return {
    accepted,
    error: failure?.message ?? null,
    errorCode: failure?.code ?? null,
  };
}

export function validateIncomingFiles(
  incoming: File[],
  current: File[],
  tool: ToolDefinition,
  limits: Limits,
): { accepted: File[]; error: string | null } {
  const { accepted, error } = validateIncomingFilesDetailed(incoming, current, tool, limits);
  return { accepted, error };
}

export function validateReadyDetailed(
  files: File[],
  tool: ToolDefinition,
  limits: Limits,
  options?: ToolOptions,
): ValidationFailure | null {
  if (tool.slug === "html-to-pdf" && options?.htmlSource === "url") return null;
  if (files.length < tool.minFiles) {
    return { code: files.length === 0 ? "empty_upload" : "too_few_files", message: tool.minMessage };
  }
  if (files.length > fileCap(tool, limits)) {
    return { code: "too_many_files", message: `You can add up to ${fileCap(tool, limits)} files.` };
  }
  const maxBytes = limits.max_file_size_mb * 1024 * 1024;
  const total = files.reduce((sum, file) => sum + file.size, 0);
  for (const file of files) {
    if (!matchesAccept(file, tool.accept)) {
      return { code: "unsupported_type", message: unsupportedFileMessage(file.name, tool) };
    }
    if (file.size <= 0) {
      return { code: "empty_upload", message: `“${file.name}” is empty.` };
    }
    if (file.size > maxBytes) {
      return {
        code: "file_too_large",
        message: `“${file.name}” is larger than the ${limits.max_file_size_mb} MB limit.`,
      };
    }
  }
  if (total > limits.max_total_size_mb * 1024 * 1024) {
    return {
      code: "total_too_large",
      message: `Those files add up to more than ${limits.max_total_size_mb} MB.`,
    };
  }
  if (tool.slug === "watermark-pdf" && options?.watermarkMode === "image" && options.watermarkImage) {
    const overlayErr = validateOverlayImageDetailed(options.watermarkImage, limits, total);
    if (overlayErr) return overlayErr;
  }
  return null;
}

export function validateReady(files: File[], tool: ToolDefinition, limits: Limits, options?: ToolOptions): string | null {
  return validateReadyDetailed(files, tool, limits, options)?.message ?? null;
}

export function validateOptionsDetailed(
  tool: ToolDefinition,
  options: ToolOptions,
  limits: Limits = defaultLimits,
): ValidationFailure | null {
  if (tool.slug === "split-pdf" && options.splitMode === "ranges") {
    return validateSplitRangesDetailed(options.ranges, options.separate, limits.max_pages);
  }
  if (tool.slug === "split-pdf" && options.splitMode === "interval") {
    const interval = Number(options.interval);
    if (!Number.isInteger(interval) || interval < 1 || interval > limits.max_pages) {
      return { code: "invalid_option", message: `Interval must be between 1 and ${limits.max_pages}.` };
    }
  }
  if (
    (tool.slug === "rotate-pdf" ||
      tool.slug === "pdf-to-jpg" ||
      tool.slug === "page-numbers" ||
      tool.slug === "watermark-pdf" ||
      tool.slug === "ocr-pdf") &&
    options.pageMode === "custom"
  ) {
    return validatePageListDetailed(options.pages, limits.max_pages);
  }
  if (tool.slug === "html-to-pdf" && options.htmlSource === "url") {
    const urlError = validateHtmlUrl(options.htmlUrl);
    return urlError ? { code: "invalid_url", message: urlError } : null;
  }
  if (tool.slug === "protect-pdf") {
    if (!options.password || options.password.length > 128) {
      return { code: "invalid_password", message: "Enter a password between 1 and 128 characters." };
    }
    if (options.ownerPassword.length > 128) {
      return { code: "invalid_password", message: "The owner password must be 128 characters or fewer." };
    }
  }
  if (tool.slug === "unlock-pdf") {
    if (!options.unlockAuthorized) {
      return {
        code: "authorization_required",
        message: "Confirm that you are authorized to remove the password from this PDF.",
      };
    }
    if (!options.password || options.password.length > 128) {
      return { code: "invalid_password", message: "Enter the PDF password." };
    }
  }
  if (tool.slug === "page-numbers") {
    const start = Number(options.startNumber);
    if (!Number.isInteger(start) || start < 1 || start > 10000) {
      return { code: "invalid_option", message: "Starting number must be between 1 and 10000." };
    }
    const size = Number(options.fontSize);
    if (!Number.isInteger(size) || size < 8 || size > 36) {
      return { code: "invalid_option", message: "Font size must be between 8 and 36." };
    }
  }
  if (tool.slug === "watermark-pdf") {
    const opacity = Number(options.watermarkOpacity);
    if (!Number.isFinite(opacity) || opacity < 0.05 || opacity > 1) {
      return { code: "invalid_option", message: "Opacity must be between 5% and 100%." };
    }
    const rot = Number(options.watermarkRotation);
    if (!Number.isInteger(rot) || rot < -90 || rot > 90) {
      return { code: "invalid_option", message: "Rotation must be between -90 and 90 degrees." };
    }
    if (options.watermarkMode === "text") {
      const txt = options.watermarkText.trim();
      if (!txt || txt.length > 120) {
        return { code: "invalid_option", message: "Enter watermark text between 1 and 120 characters." };
      }
      const wmSize = Number(options.watermarkFontSize);
      if (!Number.isInteger(wmSize) || wmSize < 12 || wmSize > 120) {
        return { code: "invalid_option", message: "Font size must be between 12 and 120." };
      }
    } else {
      if (!options.watermarkImage) {
        return { code: "invalid_option", message: "Upload a PNG or JPG watermark image." };
      }
      const scale = Number(options.watermarkScale);
      if (!Number.isFinite(scale) || scale < 0.1 || scale > 0.9) {
        return { code: "invalid_option", message: "Image scale must be between 10% and 90%." };
      }
      const overlayErr = validateOverlayImageDetailed(options.watermarkImage, limits, 0);
      if (overlayErr) return overlayErr;
    }
  }
  return null;
}

export function validateOptions(
  tool: ToolDefinition,
  options: ToolOptions,
  limits: Limits = defaultLimits,
): string | null {
  return validateOptionsDetailed(tool, options, limits)?.message ?? null;
}

export function appendOptions(form: FormData, tool: ToolDefinition, options: ToolOptions): void {
  if (tool.slug === "split-pdf") {
    form.set("mode", options.splitMode);
    form.set("ranges", options.ranges.trim());
    form.set("interval", options.interval.trim() || "1");
    form.set("separate", options.separate ? "true" : "false");
  }
  if (tool.slug === "compress-pdf") form.set("quality", options.quality);
  if (tool.slug === "rotate-pdf") {
    form.set("angle", String(options.angle));
    form.set("pages", options.pageMode === "all" ? "all" : options.pages.trim());
  }
  if (tool.slug === "pdf-to-jpg") {
    form.set("dpi", String(options.dpi));
    form.set("pages", options.pageMode === "all" ? "all" : options.pages.trim());
  }
  if (tool.slug === "jpg-to-pdf") {
    form.set("page_size", options.pageSize);
    form.set("orientation", options.orientation);
    form.set("margin", options.margin);
  }
  if (tool.slug === "pdf-to-powerpoint") form.set("mode", options.slideMode);
  if (tool.slug === "pdf-to-pdfa") form.set("level", options.pdfaLevel);
  if (tool.slug === "html-to-pdf") {
    form.set("source", options.htmlSource);
    form.set("url", options.htmlSource === "url" ? options.htmlUrl.trim() : "");
    form.set("page_size", options.pageSize === "letter" ? "letter" : "a4");
  }
  if (tool.slug === "protect-pdf") {
    form.set("user_password", options.password);
    form.set("owner_password", options.ownerPassword);
    form.set("allow_print", options.allowPrint ? "true" : "false");
    form.set("allow_copy", options.allowCopy ? "true" : "false");
    form.set("allow_modify", options.allowModify ? "true" : "false");
  }
  if (tool.slug === "unlock-pdf") {
    form.set("password", options.password);
    form.set("authorized", options.unlockAuthorized ? "true" : "false");
  }
  if (tool.slug === "page-numbers") {
    form.set("position", options.numberPosition);
    form.set("format", options.numberFormat);
    form.set("start_number", options.startNumber.trim() || "1");
    form.set("font", options.fontName);
    form.set("font_size", options.fontSize.trim() || "11");
    form.set("color", options.color);
    form.set("pages", options.pageMode === "all" ? "all" : options.pages.trim());
  }
  if (tool.slug === "watermark-pdf") {
    form.set("mode", options.watermarkMode);
    form.set("text", options.watermarkText.trim());
    form.set("font_size", options.watermarkFontSize.trim() || "48");
    form.set("color", options.color);
    form.set("opacity", options.watermarkOpacity);
    form.set("rotation", options.watermarkRotation);
    form.set("position", options.watermarkPosition);
    form.set("scale", options.watermarkScale);
    form.set("pages", options.pageMode === "all" ? "all" : options.pages.trim());
    if (options.watermarkMode === "image" && options.watermarkImage) {
      form.set("watermark_image", options.watermarkImage, options.watermarkImage.name);
    }
  }
  if (tool.slug === "ocr-pdf") {
    form.set("language", options.ocrLanguage);
    form.set("dpi", String(options.ocrDpi));
    form.set("pages", options.pageMode === "all" ? "all" : options.pages.trim());
  }
}
