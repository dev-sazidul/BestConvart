import React, { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import nextConfig from "../../next.config";
import { generateMetadata as generateToolMetadata } from "@/app/[slug]/page";
import { generateMetadata as generateBlogMetadata } from "@/app/blog/[slug]/page";
import { POST as postPreview } from "@/app/api/v1/tools/preview/route";
import { POST as postTool } from "@/app/api/v1/tools/[tool]/route";
import { Dropzone } from "@/components/upload/Dropzone";
import { Header } from "@/components/layout/Header";
import { AD_ELIGIBLE_PATHS, DEFAULT_ADSENSE_CLIENT, adsenseClient, isAdEligiblePath } from "@/lib/ads";
import { publicPaths } from "@/lib/seo";
import {
  checkRateLimit,
  extractClientIpHash,
  isTrustedProxyIp,
  resetRateLimitsForTests,
  resolveClientIp,
} from "@/lib/rate-limit";

let mockedPathname = "/merge-pdf";

vi.mock("next/navigation", () => ({
  usePathname: () => mockedPathname,
  useSearchParams: () => new URLSearchParams(),
}));

describe("Phase 10–12 pre-deployment technical SEO, AdSense, security & accessibility checks", () => {
  let container: HTMLDivElement;
  let root: Root;
  const origAdClient = process.env.NEXT_PUBLIC_ADSENSE_CLIENT;
  const origHeaderSlot = process.env.NEXT_PUBLIC_ADSENSE_SLOT_HEADER;
  const origToolRateMax = process.env.TOOL_RATE_LIMIT_MAX;
  const origPreviewRateMax = process.env.PREVIEW_RATE_LIMIT_MAX;
  const origTrustedCidrs = process.env.TRUSTED_PROXY_CIDRS;
  const origTrustProxy = process.env.TRUST_PROXY_HEADERS;

  beforeEach(() => {
    (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
    mockedPathname = "/merge-pdf";
    resetRateLimitsForTests();
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(async () => {
    await act(async () => {
      root.unmount();
    });
    container.remove();
    document.getElementById("convarter-adsense")?.remove();
    document.getElementById("converter-adsense")?.remove();
    process.env.NEXT_PUBLIC_ADSENSE_CLIENT = origAdClient;
    process.env.NEXT_PUBLIC_ADSENSE_SLOT_HEADER = origHeaderSlot;
    process.env.TOOL_RATE_LIMIT_MAX = origToolRateMax;
    process.env.PREVIEW_RATE_LIMIT_MAX = origPreviewRateMax;
    if (origTrustedCidrs === undefined) delete process.env.TRUSTED_PROXY_CIDRS;
    else process.env.TRUSTED_PROXY_CIDRS = origTrustedCidrs;
    if (origTrustProxy === undefined) delete process.env.TRUST_PROXY_HEADERS;
    else process.env.TRUST_PROXY_HEADERS = origTrustProxy;
    resetRateLimitsForTests();
    vi.resetModules();
  });

  it("configures permanent www-to-non-www redirect and AdSense-safe page + API security headers", async () => {
    const redirects = await nextConfig.redirects!();
    expect(redirects).toEqual([
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.bestconvert.site" }],
        destination: "https://bestconvert.site/:path*",
        permanent: true,
      },
    ]);

    const headers = await nextConfig.headers!();
    const apiRule = headers.find((r) => r.source === "/api/:path*");
    const pageRule = headers.find((r) => r.source === "/((?!api/).*)");
    expect(apiRule?.headers).toEqual(
      expect.arrayContaining([
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "no-referrer" },
        { key: "X-Frame-Options", value: "DENY" },
        { key: "Cache-Control", value: "no-store" },
      ]),
    );
    expect(pageRule?.headers).toEqual(
      expect.arrayContaining([
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "X-Frame-Options", value: "SAMEORIGIN" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
      ]),
    );
  });

  it("omits self-canonicals and duplicate robots on dynamic 404 tool and blog slugs", async () => {
    const missingToolMeta = await generateToolMetadata({ params: Promise.resolve({ slug: "not-a-valid-tool" }) });
    expect(missingToolMeta.alternates).toBeUndefined();
    expect(missingToolMeta.robots).toBeUndefined();

    const validToolMeta = await generateToolMetadata({ params: Promise.resolve({ slug: "merge-pdf" }) });
    expect(validToolMeta.alternates?.canonical).toBe("https://bestconvert.site/merge-pdf");

    const missingBlogMeta = await generateBlogMetadata({ params: Promise.resolve({ slug: "not-a-valid-post" }) });
    expect(missingBlogMeta.alternates).toBeUndefined();
    expect(missingBlogMeta.robots).toBeUndefined();

    const validBlogMeta = await generateBlogMetadata({
      params: Promise.resolve({ slug: "compress-pdf-under-100kb-200kb" }),
    });
    expect(validBlogMeta.alternates?.canonical).toBe(
      "https://bestconvert.site/blog/compress-pdf-under-100kb-200kb",
    );
  });

  it("preserves AdSense publisher ID, keeps client ad allowlist synced with publicPaths, prevents duplicate script injection, and suppresses ads on 404 routes", async () => {
    expect([...AD_ELIGIBLE_PATHS].sort()).toEqual([...publicPaths()].sort());
    expect(isAdEligiblePath("/merge-pdf/")).toBe(true);
    expect(isAdEligiblePath("/unknown-404")).toBe(false);

    delete process.env.NEXT_PUBLIC_ADSENSE_CLIENT;
    expect(adsenseClient()).toBe(DEFAULT_ADSENSE_CLIENT);
    expect(adsenseClient()).toBe("ca-pub-5871594289590523");

    process.env.NEXT_PUBLIC_ADSENSE_CLIENT = "ca-pub-5871594289590523";
    process.env.NEXT_PUBLIC_ADSENSE_SLOT_HEADER = "1234567890";
    vi.resetModules();

    // Simulate RootLayout's existing <script id="convarter-adsense">
    const rootScript = document.createElement("script");
    rootScript.id = "convarter-adsense";
    document.head.appendChild(rootScript);

    const { AdSlot } = await import("@/components/ads/AdSlot");

    // 1. Indexable tool page: renders <ins class="adsbygoogle"> without injecting a second script
    mockedPathname = "/merge-pdf";
    window.adsbygoogle = [];
    await act(async () => {
      root.render(<AdSlot slot="header" />);
    });
    expect(container.querySelector("ins.adsbygoogle")).toBeTruthy();
    expect(document.head.querySelectorAll('script[id$="-adsense"]')).toHaveLength(1);
    expect(window.adsbygoogle).toHaveLength(1);

    // 2. Non-indexable 404 route: suppresses ad unit completely
    mockedPathname = "/unknown-404-route";
    window.adsbygoogle = [];
    await act(async () => {
      root.render(<AdSlot slot="header" />);
    });
    expect(container.querySelector("ins.adsbygoogle")).toBeNull();
    expect(window.adsbygoogle).toHaveLength(0);
  });

  it("trusts CF-Connecting-IP only when peer is in Cloudflare CIDRs and blocks X-Forwarded-For spoofing", async () => {
    expect(isTrustedProxyIp("172.64.100.12")).toBe(true);
    expect(isTrustedProxyIp("2606:4700::6810:1")).toBe(true);
    expect(isTrustedProxyIp("::ffff:104.16.10.5")).toBe(true);
    expect(isTrustedProxyIp("198.51.100.77")).toBe(false);

    // 1. Valid Cloudflare IPv4 proxy hop + CF-Connecting-IP (even if client prepended spoofed XFF)
    const cfReq = new Request("https://bestconvert.site/api/v1/tools/merge", {
      method: "POST",
      headers: {
        "cf-connecting-ip": "203.0.113.42",
        "x-forwarded-for": "1.1.1.1, 203.0.113.42, 172.64.100.12",
        "x-real-ip": "172.64.100.12",
      },
    });
    expect(resolveClientIp(cfReq)).toBe("203.0.113.42");

    // 2. Valid Cloudflare IPv6 proxy hop without CF-Connecting-IP -> strips Cloudflare hop right-to-left, ignores leftmost spoof
    const cfV6Req = new Request("https://bestconvert.site/api/v1/tools/merge", {
      method: "POST",
      headers: {
        "x-forwarded-for": "9.9.9.9, 2001:db8::42, 2606:4700::6810:1",
      },
    });
    expect(resolveClientIp(cfV6Req)).toBe("2001:db8::42");

    // 3. Direct-to-origin bypass attacker spoofing CF-Connecting-IP and fake Cloudflare XFF hop
    const directSpoofReq = new Request("https://bestconvert.site/api/v1/tools/merge", {
      method: "POST",
      headers: {
        "cf-connecting-ip": "8.8.8.8",
        "x-forwarded-for": "8.8.8.8, 172.64.100.12, 198.51.100.77",
        "x-real-ip": "198.51.100.77",
      },
    });
    expect(resolveClientIp(directSpoofReq)).toBe("198.51.100.77");

    // 4. Bare CF-Connecting-IP with no verified peer IP -> rejected
    const bareCfReq = new Request("https://bestconvert.site/api/v1/tools/merge", {
      method: "POST",
      headers: {
        "cf-connecting-ip": "203.0.113.42",
      },
    });
    expect(resolveClientIp(bareCfReq)).toBe("unknown");

    // 5. Custom TRUSTED_PROXY_CIDRS=none disables trusting Cloudflare headers even from Cloudflare IPs
    process.env.TRUSTED_PROXY_CIDRS = "none";
    resetRateLimitsForTests();
    expect(resolveClientIp(cfReq)).toBe("172.64.100.12");
    delete process.env.TRUSTED_PROXY_CIDRS;
    resetRateLimitsForTests();

    const hash = extractClientIpHash(cfReq);
    expect(hash).toMatch(/^[a-f0-9]{64}$/);
    expect(hash).not.toContain("203.0.113.42");

    expect(checkRateLimit({ scope: "tool", ipHash: hash, maxRequests: 2, windowMs: 60_000, nowMs: 1000 })).toEqual({
      allowed: true,
    });
    expect(checkRateLimit({ scope: "tool", ipHash: hash, maxRequests: 2, windowMs: 60_000, nowMs: 2000 })).toEqual({
      allowed: true,
    });
    const blocked = checkRateLimit({ scope: "tool", ipHash: hash, maxRequests: 2, windowMs: 60_000, nowMs: 3000 });
    expect(blocked.allowed).toBe(false);
    // Preview scope remains independent from tool conversion scope
    expect(checkRateLimit({ scope: "preview", ipHash: hash, maxRequests: 2, windowMs: 60_000, nowMs: 3000 })).toEqual({
      allowed: true,
    });
    // Window expiry restores quota
    expect(checkRateLimit({ scope: "tool", ipHash: hash, maxRequests: 2, windowMs: 60_000, nowMs: 62_000 })).toEqual({
      allowed: true,
    });

    // Verify route handlers return HTTP 429 + Retry-After when rate limit is exceeded
    resetRateLimitsForTests();
    process.env.TOOL_RATE_LIMIT_MAX = "1";
    process.env.PREVIEW_RATE_LIMIT_MAX = "1";

    const makeMultipartReq = (url: string, ip: string) =>
      new Request(url, {
        method: "POST",
        headers: {
          "content-type": "multipart/form-data; boundary=---bc",
          "content-length": "9999999999", // First allowed request triggers fast 413 without needing backend
          "x-forwarded-for": ip,
        },
      });

    const firstToolRes = await postTool(makeMultipartReq("https://bestconvert.site/api/v1/tools/merge", "198.51.100.7"), {
      params: Promise.resolve({ tool: "merge" }),
    });
    expect(firstToolRes.status).toBe(413);

    const secondToolRes = await postTool(
      makeMultipartReq("https://bestconvert.site/api/v1/tools/merge", "198.51.100.7"),
      { params: Promise.resolve({ tool: "merge" }) },
    );
    expect(secondToolRes.status).toBe(429);
    expect(Number(secondToolRes.headers.get("Retry-After"))).toBeGreaterThanOrEqual(1);
    expect(await secondToolRes.json()).toMatchObject({ error: { code: "rate_limited" } });

    const firstPrevRes = await postPreview(
      makeMultipartReq("https://bestconvert.site/api/v1/tools/preview", "198.51.100.8"),
    );
    expect(firstPrevRes.status).toBe(413);

    const secondPrevRes = await postPreview(
      makeMultipartReq("https://bestconvert.site/api/v1/tools/preview", "198.51.100.8"),
    );
    expect(secondPrevRes.status).toBe(429);
    expect(await secondPrevRes.json()).toMatchObject({ error: { code: "rate_limited" } });
  });

  it("uses valid ARIA disclosure regions in Header and accessible labels on Dropzone file inputs", async () => {
    await act(async () => {
      root.render(
        <>
          <Header />
          <Dropzone accept={["application/pdf"]} multiple title="Select PDF files" hint="Drop here" onFiles={() => {}} />
          <Dropzone
            variant="compact"
            accept={["application/pdf"]}
            multiple
            title="Add more files"
            hint=""
            onFiles={() => {}}
          />
        </>,
      );
    });

    const allToolsBtn = Array.from(container.querySelectorAll("button")).find((b) =>
      b.textContent?.includes("All tools"),
    )!;
    await act(async () => {
      allToolsBtn.click();
    });

    const menuRegion = container.querySelector("#all-tools-menu");
    expect(menuRegion).toBeTruthy();
    expect(menuRegion?.getAttribute("role")).toBe("region");
    expect(container.querySelector('[role="menu"]')).toBeNull();

    const fileInputs = Array.from(container.querySelectorAll<HTMLInputElement>('input[type="file"]'));
    expect(fileInputs.map((i) => i.getAttribute("aria-label"))).toEqual(["Select PDF files", "Add more files"]);
  });
});
