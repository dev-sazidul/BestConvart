import type { ToolDefinition } from "@/lib/tools";

export const GA_MEASUREMENT_ID = "G-WGB9EGCRD6";
export const CLARITY_PROJECT_ID = "zafsgpln72";

export type ToolAnalyticsMeta = Pick<ToolDefinition, "slug" | "name" | "category">;
export type UploadRole = "primary" | "overlay" | "signature";
export type ConversionInputMode = "file" | "url";
export type OutputKind = "single" | "zip";
export type FailureSource = "client" | "server";

type LocationLike = {
  hostname: string;
  pathname: string;
  search?: string;
  origin?: string;
};

const ALLOWED_ATTRIBUTION_PARAMS = new Set([
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
  "utm_id",
  "gclid",
  "dclid",
  "wbraid",
  "gbraid",
  "msclkid",
  "fbclid",
]);

const NON_PRODUCTION_HOST_SUFFIXES = [
  ".localhost",
  ".local",
  ".internal",
  ".test",
  ".invalid",
  ".example",
];

const BLOCKED_PATH_PATTERN =
  /^\/(@vite|@react-refresh|@fs(\/|$)|@id(\/|$)|__vite|__nextjs|_next(\/|$)|src(\/|$)|node_modules(\/|$)|api(\/|$)|healthz(\/|$))/i;

const BLOCKED_ASSET_EXT_PATTERN = /\.(tsx?|jsx?|mjs|cjs|css|scss|sass|less|map|vue|svelte)$/i;

const BLOCKED_VITE_QUERY_PATTERN = /(?:^|[?&])(import|html-proxy|direct|raw)(?:=|&|$)/i;

const PRIVATE_IPV4_PATTERN =
  /^(127\.|10\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[0-1])\.)/;

const MAX_DEDUPE_KEYS = 500;
const emittedEventKeys = new Set<string>();
let lastTrackedPagePath = "";

export function isProductionTrackableHost(hostname: string): boolean {
  const host = (hostname || "").trim().toLowerCase().replace(/^\[|\]$/g, "");
  if (!host) return false;
  if (
    host === "localhost" ||
    host === "127.0.0.1" ||
    host === "::1" ||
    host === "0.0.0.0" ||
    host.startsWith("fe80:") ||
    host.startsWith("fc00:") ||
    host.startsWith("fd00:")
  ) {
    return false;
  }
  if (!host.includes(".")) return false;
  if (PRIVATE_IPV4_PATTERN.test(host)) return false;
  if (/^\d+\.\d+\.\d+\.\d+$/.test(host)) return false;
  if (NON_PRODUCTION_HOST_SUFFIXES.some((suffix) => host.endsWith(suffix))) {
    return false;
  }
  return true;
}

export function isBlockedTrackingPath(pathname: string, search = ""): boolean {
  const path = (pathname || "/").trim();
  if (!path.startsWith("/")) return true;
  if (BLOCKED_PATH_PATTERN.test(path)) return true;
  if (BLOCKED_ASSET_EXT_PATTERN.test(path)) return true;
  if (search && BLOCKED_VITE_QUERY_PATTERN.test(search)) return true;
  return false;
}

export function isTrackableUrl(locationLike?: LocationLike): boolean {
  const loc = locationLike ?? (typeof window !== "undefined" ? window.location : undefined);
  if (!loc) return false;
  return isProductionTrackableHost(loc.hostname) && !isBlockedTrackingPath(loc.pathname, loc.search ?? "");
}

export function normalizeTrackingPath(pathname: string): string {
  const raw = (pathname || "/").split("?")[0]?.split("#")[0]?.trim() || "/";
  const withLeadingSlash = raw.startsWith("/") ? raw : `/${raw}`;
  if (withLeadingSlash.length > 1 && withLeadingSlash.endsWith("/")) {
    return withLeadingSlash.replace(/\/+$/, "") || "/";
  }
  return withLeadingSlash;
}

export function buildSafePageLocation(locationLike: {
  origin: string;
  pathname: string;
  search?: string;
}): { pagePath: string; pageLocation: string } {
  const pagePath = normalizeTrackingPath(locationLike.pathname);
  const origin = (locationLike.origin || "").replace(/\/$/, "");
  const filtered = new URLSearchParams();
  if (locationLike.search) {
    const incoming = new URLSearchParams(locationLike.search);
    for (const [key, value] of incoming.entries()) {
      const normalizedKey = key.toLowerCase();
      if (ALLOWED_ATTRIBUTION_PARAMS.has(normalizedKey) && value) {
        filtered.append(normalizedKey, value.slice(0, 120));
      }
    }
  }
  const query = filtered.toString();
  const pageLocation = query ? `${origin}${pagePath}?${query}` : `${origin}${pagePath}`;
  return { pagePath, pageLocation };
}

/**
 * Inline host-only browser guard used by the GA4 `gtag` bootstrap (`send_page_view: false`)
 * so `window.gtag` is always initialized on production domains even if the initial landing
 * URL is a 404 path and the user subsequently navigates via SPA links to a tool page.
 */
export const ANALYTICS_HOST_GUARD_IIFE = [
  "(function(loc){",
  "var h=(loc.hostname||'').toLowerCase().replace(/^\\[|\\]$/g,'');",
  "if(!h||h==='localhost'||h==='::1'||h==='0.0.0.0'||h.indexOf('.')===-1)return false;",
  "if(/^\\d+\\.\\d+\\.\\d+\\.\\d+$/.test(h))return false;",
  "if(/^(fe80:|fc00:|fd00:)/.test(h))return false;",
  "if(/\\.(localhost|local|internal|test|invalid|example)$/.test(h))return false;",
  "return true;",
  "})(window.location)",
].join("");

/**
 * Inline host + path browser guard shared by Microsoft Clarity so non-production hosts
 * (localhost, LAN IPs) and Vite/internal asset URLs never record development/bot sessions.
 */
export const ANALYTICS_BROWSER_GUARD_IIFE = [
  "(function(loc){",
  "var h=(loc.hostname||'').toLowerCase().replace(/^\\[|\\]$/g,'');",
  "if(!h||h==='localhost'||h==='::1'||h==='0.0.0.0'||h.indexOf('.')===-1)return false;",
  "if(/^\\d+\\.\\d+\\.\\d+\\.\\d+$/.test(h))return false;",
  "if(/^(fe80:|fc00:|fd00:)/.test(h))return false;",
  "if(/\\.(localhost|local|internal|test|invalid|example)$/.test(h))return false;",
  "var p=loc.pathname||'/';",
  "if(/^\\/(@vite|@react-refresh|@fs(\\/|$)|@id(\\/|$)|__vite|__nextjs|_next(\\/|$)|src(\\/|$)|node_modules(\\/|$)|api(\\/|$)|healthz(\\/|$))/i.test(p))return false;",
  "if(/\\.(tsx?|jsx?|mjs|cjs|css|scss|sass|less|map|vue|svelte)$/i.test(p))return false;",
  "if(/(?:^|[?&])(import|html-proxy|direct|raw)(?:=|&|$)/i.test(loc.search||''))return false;",
  "return true;",
  "})(window.location)",
].join("");

function rememberDedupeKey(key: string): boolean {
  if (emittedEventKeys.has(key)) return false;
  if (emittedEventKeys.size >= MAX_DEDUPE_KEYS) {
    const oldest = emittedEventKeys.values().next().value;
    if (oldest !== undefined) emittedEventKeys.delete(oldest);
  }
  emittedEventKeys.add(key);
  return true;
}

export function toKilobytes(bytes: number): number {
  if (!Number.isFinite(bytes) || bytes <= 0) return 0;
  return Math.round(bytes / 1024);
}

const KNOWN_ERROR_CODES = new Set([
  "empty_upload",
  "unsupported_type",
  "invalid_pdf",
  "invalid_image",
  "image_too_large",
  "file_too_large",
  "total_too_large",
  "too_many_files",
  "too_few_files",
  "too_many_pages",
  "invalid_range",
  "invalid_url",
  "invalid_password",
  "authorization_required",
  "invalid_option",
  "too_many_operations",
  "unreadable_file",
  "encrypted_pdf",
  "processing_failed",
  "preview_failed",
  "busy",
  "not_found",
  "network_error",
  "converter_unavailable",
  "rate_limited",
  "timeout",
]);

export function sanitizeErrorCode(code: string | undefined): string {
  if (!code) return "processing_failed";
  const cleaned = code
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_]+/g, "_")
    .replace(/^_+|_+$/g, "");
  if (!cleaned) return "processing_failed";
  if (KNOWN_ERROR_CODES.has(cleaned)) return cleaned;
  // Accept short machine-style snake_case codes from backend APIs while rejecting
  // free-form sentences or strings with file extensions that might contain filenames.
  if (
    /^[a-z][a-z0-9_]{1,39}$/.test(cleaned) &&
    cleaned.split("_").length <= 5 &&
    !/_(pdf|docx?|xlsx?|pptx?|jpe?g|png|html?|zip)(_|$)/.test(cleaned)
  ) {
    return cleaned;
  }
  return "processing_failed";
}

export function resolveOutputKind(metaOutputKind: unknown): OutputKind {
  return metaOutputKind === "zip" ? "zip" : "single";
}

function canSendGaEvent(): boolean {
  if (typeof window === "undefined") return false;
  if (!isTrackableUrl(window.location)) return false;
  return typeof window.gtag === "function";
}

function sendDeduplicatedGaEvent(
  dedupeKeys: string[],
  eventName: string,
  params: Record<string, string | number>,
): boolean {
  if (!canSendGaEvent()) return false;
  const activeKeys = dedupeKeys.filter(Boolean);
  if (activeKeys.some((key) => emittedEventKeys.has(key))) return false;
  for (const key of activeKeys) {
    rememberDedupeKey(key);
  }
  window.gtag!("event", eventName, {
    send_to: GA_MEASUREMENT_ID,
    ...params,
  });
  return true;
}

export function trackPageView(options?: { title?: string }): boolean {
  if (!canSendGaEvent()) return false;

  const { pagePath, pageLocation } = buildSafePageLocation(window.location);
  if (lastTrackedPagePath === pagePath) return false;
  lastTrackedPagePath = pagePath;

  window.gtag!("event", "page_view", {
    send_to: GA_MEASUREMENT_ID,
    page_path: pagePath,
    page_location: pageLocation,
    page_title: (options?.title ?? document.title ?? "").trim(),
  });
  return true;
}

export function trackFileUpload(input: {
  uploadId: string;
  tool: ToolAnalyticsMeta;
  fileCount: number;
  totalSizeBytes: number;
  uploadRole?: UploadRole;
}): boolean {
  if (!input.uploadId || input.fileCount <= 0) return false;
  return sendDeduplicatedGaEvent([`file_upload:${input.uploadId}`], "file_upload", {
    tool_slug: input.tool.slug,
    tool_name: input.tool.name,
    tool_category: input.tool.category,
    file_count: Math.max(1, Math.round(input.fileCount)),
    total_size_kb: toKilobytes(input.totalSizeBytes),
    upload_role: input.uploadRole ?? "primary",
  });
}

export function trackConversionStart(input: {
  attemptId: string;
  tool: ToolAnalyticsMeta;
  fileCount: number;
  totalSizeBytes: number;
  inputMode?: ConversionInputMode;
}): boolean {
  if (!input.attemptId) return false;
  return sendDeduplicatedGaEvent([`conversion_start:${input.attemptId}`], "conversion_start", {
    tool_slug: input.tool.slug,
    tool_name: input.tool.name,
    tool_category: input.tool.category,
    file_count: Math.max(0, Math.round(input.fileCount)),
    total_size_kb: toKilobytes(input.totalSizeBytes),
    input_mode: input.inputMode ?? "file",
  });
}

export function trackConversionSuccess(input: {
  attemptId: string;
  jobId: string;
  tool: ToolAnalyticsMeta;
  fileCount: number;
  outputSizeBytes: number;
  outputKind: OutputKind;
}): boolean {
  if (!input.attemptId && !input.jobId) return false;
  const keys = [
    input.attemptId ? `conversion_success:attempt:${input.attemptId}` : "",
    input.jobId ? `conversion_success:job:${input.jobId}` : "",
  ];
  return sendDeduplicatedGaEvent(keys, "conversion_success", {
    tool_slug: input.tool.slug,
    tool_name: input.tool.name,
    tool_category: input.tool.category,
    file_count: Math.max(0, Math.round(input.fileCount)),
    output_size_kb: toKilobytes(input.outputSizeBytes),
    output_kind: input.outputKind,
  });
}

export function trackConversionFailure(input: {
  attemptId: string;
  tool: ToolAnalyticsMeta;
  fileCount: number;
  errorCode?: string;
  httpStatus?: number;
  failureSource?: FailureSource;
}): boolean {
  if (!input.attemptId) return false;
  const status = Number.isFinite(input.httpStatus) ? Math.max(0, Math.round(input.httpStatus!)) : 0;
  const source: FailureSource = input.failureSource ?? (status > 0 ? "server" : "server");
  return sendDeduplicatedGaEvent([`conversion_failure:${input.attemptId}`], "conversion_failure", {
    tool_slug: input.tool.slug,
    tool_name: input.tool.name,
    tool_category: input.tool.category,
    file_count: Math.max(0, Math.round(input.fileCount)),
    error_code: sanitizeErrorCode(input.errorCode),
    failure_source: source,
    http_status: status,
  });
}

export function trackFileDownload(input: {
  jobId: string;
  tool: ToolAnalyticsMeta;
  outputSizeBytes: number;
  outputKind: OutputKind;
}): boolean {
  if (!input.jobId) return false;
  return sendDeduplicatedGaEvent([`file_download:${input.jobId}`], "file_download", {
    tool_slug: input.tool.slug,
    tool_name: input.tool.name,
    tool_category: input.tool.category,
    output_size_kb: toKilobytes(input.outputSizeBytes),
    output_kind: input.outputKind,
  });
}

export function resetTrackingStateForTests(): void {
  emittedEventKeys.clear();
  lastTrackedPagePath = "";
}
