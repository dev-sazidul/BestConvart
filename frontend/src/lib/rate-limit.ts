import { createHash } from "node:crypto";
import { BlockList, isIP } from "node:net";
import { NO_STORE } from "@/lib/converter";

type Bucket = {
  timestamps: number[];
};

const MAX_BUCKETS = 5000;
const buckets = new Map<string, Bucket>();

export const DEFAULT_WINDOW_MS = 10 * 60 * 1000;
export const DEFAULT_TOOL_MAX_REQUESTS = 30;
export const DEFAULT_PREVIEW_MAX_REQUESTS = 120;

/**
 * Official Cloudflare IPv4 & IPv6 edge proxy ranges (https://www.cloudflare.com/ips/).
 * Override or extend via `TRUSTED_PROXY_CIDRS` (comma-separated CIDRs, or "none" to disable).
 */
export const CLOUDFLARE_IPV4_CIDRS = [
  "173.245.48.0/20",
  "103.21.244.0/22",
  "103.22.200.0/22",
  "103.31.4.0/22",
  "141.101.64.0/18",
  "108.162.192.0/18",
  "190.93.240.0/20",
  "188.114.96.0/20",
  "197.234.240.0/22",
  "198.41.128.0/17",
  "162.158.0.0/15",
  "104.16.0.0/13",
  "104.24.0.0/14",
  "172.64.0.0/13",
  "131.0.72.0/22",
] as const;

export const CLOUDFLARE_IPV6_CIDRS = [
  "2400:cb00::/32",
  "2606:4700::/32",
  "2803:f800::/32",
  "2405:b500::/32",
  "2405:8100::/32",
  "2a06:98c0::/29",
  "2c0f:f248::/32",
] as const;

export const DEFAULT_CLOUDFLARE_CIDRS = [
  ...CLOUDFLARE_IPV4_CIDRS,
  ...CLOUDFLARE_IPV6_CIDRS,
] as const;

let cachedCidrRaw: string | undefined;
let cachedBlockList: BlockList | null = null;

export function normalizeIpLiteral(raw: string | null | undefined): string | null {
  if (!raw) return null;
  let candidate = raw.trim();
  if (!candidate) return null;

  // Bracketed IPv6 with optional port: [2606:4700::1]:443
  if (candidate.startsWith("[")) {
    const closeIdx = candidate.indexOf("]");
    if (closeIdx === -1) return null;
    candidate = candidate.slice(1, closeIdx);
  } else if (/^\d{1,3}(?:\.\d{1,3}){3}:\d+$/.test(candidate)) {
    // IPv4 with port: 203.0.113.10:54321
    candidate = candidate.slice(0, candidate.lastIndexOf(":"));
  }

  // Strip IPv4-mapped IPv6 prefix ::ffff:172.64.0.1 -> 172.64.0.1
  if (candidate.toLowerCase().startsWith("::ffff:")) {
    const v4Part = candidate.slice(7);
    if (isIP(v4Part) === 4) {
      return v4Part;
    }
  }

  return isIP(candidate) !== 0 ? candidate.toLowerCase() : null;
}

function buildBlockList(cidrs: readonly string[]): BlockList {
  const list = new BlockList();
  for (const entry of cidrs) {
    const trimmed = entry.trim();
    if (!trimmed || trimmed.toLowerCase() === "none") continue;
    const [rawNet, rawPrefix] = trimmed.split("/");
    const netIp = normalizeIpLiteral(rawNet);
    if (!netIp) continue;
    const family = isIP(netIp);
    if (family !== 4 && family !== 6) continue;
    const maxBits = family === 4 ? 32 : 128;
    const prefix = rawPrefix !== undefined ? Number(rawPrefix) : maxBits;
    if (!Number.isInteger(prefix) || prefix < 0 || prefix > maxBits) continue;
    list.addSubnet(netIp, prefix, family === 4 ? "ipv4" : "ipv6");
  }
  return list;
}

function getTrustedProxyBlockList(): BlockList {
  const envRaw = process.env.TRUSTED_PROXY_CIDRS;
  if (cachedBlockList && cachedCidrRaw === envRaw) {
    return cachedBlockList;
  }
  cachedCidrRaw = envRaw;
  if (envRaw !== undefined) {
    const trimmed = envRaw.trim();
    cachedBlockList =
      !trimmed || trimmed.toLowerCase() === "none"
        ? new BlockList()
        : buildBlockList(trimmed.split(","));
  } else {
    cachedBlockList = buildBlockList(DEFAULT_CLOUDFLARE_CIDRS);
  }
  return cachedBlockList;
}

export function isTrustedProxyIp(ip: string | null | undefined): boolean {
  const normalized = normalizeIpLiteral(ip);
  if (!normalized) return false;
  const family = isIP(normalized);
  if (family !== 4 && family !== 6) return false;
  return getTrustedProxyBlockList().check(normalized, family === 4 ? "ipv4" : "ipv6");
}

/**
 * Resolve the true client IP behind local Nginx + Cloudflare Proxy without trusting
 * spoofable leftmost `X-Forwarded-For` values or unverified `CF-Connecting-IP` headers:
 *
 * 1. `CF-Connecting-IP` (or walking `X-Forwarded-For` past Cloudflare hops) is ONLY trusted
 *    when the immediate external peer seen by local Nginx (rightmost `X-Forwarded-For` hop
 *    or `X-Real-IP`) belongs to `TRUSTED_PROXY_CIDRS` (Cloudflare IPv4/IPv6 ranges).
 * 2. When the immediate peer is NOT a configured Cloudflare IP (e.g., direct-to-origin
 *    traffic or Nginx `real_ip_header` already unwrapped `$remote_addr`), `CF-Connecting-IP`
 *    and any leftmost `X-Forwarded-For` hops are ignored; only the rightmost peer IP is used.
 */
export function resolveClientIp(request: Request): string {
  if ((process.env.TRUST_PROXY_HEADERS ?? "").trim().toLowerCase() === "false") {
    return "unknown";
  }

  const rawXff = request.headers.get("x-forwarded-for") ?? "";
  const xffIps: string[] = [];
  for (const part of rawXff.split(",")) {
    const parsed = normalizeIpLiteral(part);
    if (parsed) xffIps.push(parsed);
  }

  const xRealIp = normalizeIpLiteral(request.headers.get("x-real-ip"));
  const cfConnectingIp = normalizeIpLiteral(request.headers.get("cf-connecting-ip"));

  const immediatePeer = xffIps.length > 0 ? xffIps[xffIps.length - 1]! : xRealIp;
  if (!immediatePeer) {
    return "unknown";
  }

  if (isTrustedProxyIp(immediatePeer)) {
    if (cfConnectingIp && !isTrustedProxyIp(cfConnectingIp)) {
      return cfConnectingIp;
    }
    for (let i = xffIps.length - 1; i >= 0; i--) {
      const candidate = xffIps[i]!;
      if (!isTrustedProxyIp(candidate)) {
        return candidate;
      }
    }
    return cfConnectingIp ?? immediatePeer;
  }

  return immediatePeer;
}

export function extractClientIpHash(request: Request): string {
  const ip = resolveClientIp(request);
  return createHash("sha256").update(ip).digest("hex");
}

function positiveEnvInt(value: string | undefined, fallback: number): number {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
}

export function checkRateLimit(input: {
  scope: "tool" | "preview";
  ipHash: string;
  maxRequests?: number;
  windowMs?: number;
  nowMs?: number;
}): { allowed: true } | { allowed: false; retryAfterSeconds: number } {
  const now = input.nowMs ?? Date.now();
  const windowMs = input.windowMs ?? DEFAULT_WINDOW_MS;
  const maxRequests =
    input.maxRequests ??
    (input.scope === "tool"
      ? positiveEnvInt(process.env.TOOL_RATE_LIMIT_MAX, DEFAULT_TOOL_MAX_REQUESTS)
      : positiveEnvInt(process.env.PREVIEW_RATE_LIMIT_MAX, DEFAULT_PREVIEW_MAX_REQUESTS));

  const key = `${input.scope}:${input.ipHash}`;
  const cutoff = now - windowMs;
  const existing = buckets.get(key);
  const recent = existing ? existing.timestamps.filter((t) => t > cutoff) : [];

  if (recent.length >= maxRequests) {
    if (existing) {
      existing.timestamps = recent;
    }
    const oldestInWindow = recent[0] ?? now;
    const retryAfterSeconds = Math.max(1, Math.ceil((oldestInWindow + windowMs - now) / 1000));
    return { allowed: false, retryAfterSeconds };
  }

  recent.push(now);
  if (buckets.has(key)) {
    buckets.delete(key);
  } else if (buckets.size >= MAX_BUCKETS) {
    const oldestKey = buckets.keys().next().value;
    if (oldestKey !== undefined) {
      buckets.delete(oldestKey);
    }
  }
  buckets.set(key, { timestamps: recent });
  return { allowed: true };
}

export function rateLimitedResponse(retryAfterSeconds: number): Response {
  return Response.json(
    {
      error: {
        code: "rate_limited",
        message: "Too many requests from your network right now. Please wait a minute and try again.",
      },
    },
    {
      status: 429,
      headers: {
        ...NO_STORE,
        "Retry-After": String(Math.max(1, retryAfterSeconds)),
      },
    },
  );
}

export function resetRateLimitsForTests(): void {
  buckets.clear();
  cachedCidrRaw = undefined;
  cachedBlockList = null;
}
