import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  ANALYTICS_BROWSER_GUARD_IIFE,
  buildSafePageLocation,
  CLARITY_PROJECT_ID,
  GA_MEASUREMENT_ID,
  isBlockedTrackingPath,
  isProductionTrackableHost,
  isTrackableUrl,
  resetTrackingStateForTests,
  resolveOutputKind,
  sanitizeErrorCode,
  trackConversionFailure,
  trackConversionStart,
  trackConversionSuccess,
  trackFileDownload,
  trackFileUpload,
  trackPageView,
} from "@/lib/ga";
import { availableTools } from "@/lib/tools";

type FakeLocation = {
  hostname: string;
  pathname: string;
  search: string;
  origin: string;
  href: string;
};

function evaluateInlineBrowserGuard(loc: FakeLocation): boolean {
  const fn = new Function("window", `return ${ANALYTICS_BROWSER_GUARD_IIFE};`);
  return Boolean(fn({ location: loc }));
}

describe("GA4 tracking and production host/path filters", () => {
  const originalWindow = globalThis.window;
  const originalDocument = globalThis.document;
  let gtagSpy: ReturnType<typeof vi.fn>;
  let fakeLocation: FakeLocation;

  function installBrowserEnv(url: string, title = "BestConvert Test") {
    const parsed = new URL(url);
    fakeLocation = {
      hostname: parsed.hostname,
      pathname: parsed.pathname,
      search: parsed.search,
      origin: parsed.origin,
      href: parsed.href,
    };
    gtagSpy = vi.fn();
    Object.defineProperty(globalThis, "window", {
      configurable: true,
      writable: true,
      value: {
        location: fakeLocation,
        gtag: gtagSpy,
      },
    });
    Object.defineProperty(globalThis, "document", {
      configurable: true,
      writable: true,
      value: {
        title,
      },
    });
  }

  beforeEach(() => {
    resetTrackingStateForTests();
    installBrowserEnv("https://bestconvert.site/merge-pdf", "Merge PDF Online Free — BestConvert");
  });

  afterEach(() => {
    resetTrackingStateForTests();
    Object.defineProperty(globalThis, "window", {
      configurable: true,
      writable: true,
      value: originalWindow,
    });
    Object.defineProperty(globalThis, "document", {
      configurable: true,
      writable: true,
      value: originalDocument,
    });
  });

  it("keeps exact production GA4 and Clarity identifiers intact", () => {
    expect(GA_MEASUREMENT_ID).toBe("G-WGB9EGCRD6");
    expect(CLARITY_PROJECT_ID).toBe("zafsgpln72");
  });

  it("blocks localhost, private LAN IPs, and dev suffixes while allowing public domains", () => {
    expect(isProductionTrackableHost("bestconvert.site")).toBe(true);
    expect(isProductionTrackableHost("www.bestconvert.site")).toBe(true);

    for (const devHost of [
      "",
      "localhost",
      "LOCALHOST",
      "127.0.0.1",
      "::1",
      "[::1]",
      "0.0.0.0",
      "10.0.0.12",
      "192.168.1.50",
      "172.18.0.3",
      "app.localhost",
      "macbook.local",
      "staging.internal",
      "preview.test",
      "convarter.example",
      "frontend",
    ]) {
      expect(isProductionTrackableHost(devHost)).toBe(false);
    }
  });

  it("blocks Vite internal URLs, Next.js internals, API routes, and raw module requests", () => {
    for (const [pathname, search] of [
      ["/@vite/client", ""],
      ["/@react-refresh", ""],
      ["/@fs/Users/dev/main.tsx", ""],
      ["/@id/__x00__react", ""],
      ["/__vite_ping", ""],
      ["/src/main.tsx", ""],
      ["/node_modules/.vite/deps/react.js", "?v=123"],
      ["/_next/static/chunks/app.js", ""],
      ["/api/v1/tools/merge", ""],
      ["/healthz", ""],
      ["/merge-pdf", "?import"],
      ["/index.html", "?html-proxy&index=0.js"],
    ] as const) {
      expect(isBlockedTrackingPath(pathname, search)).toBe(true);
    }

    for (const publicPath of [
      "/",
      "/tools",
      "/convert-pdf",
      "/merge-pdf",
      "/edit-pdf",
      "/sign-pdf",
      "/blog",
      "/blog/compress-pdf-under-100kb-200kb",
      "/about",
      "/contact",
      "/privacy",
      "/terms",
      "/help",
    ]) {
      expect(isBlockedTrackingPath(publicPath)).toBe(false);
    }
  });

  it("keeps the inline RootLayout browser guard aligned with isTrackableUrl", () => {
    const cases = [
      ["https://bestconvert.site/", true],
      ["https://bestconvert.site/merge-pdf?utm_source=google", true],
      ["http://localhost:3000/merge-pdf", false],
      ["http://127.0.0.1:5173/", false],
      ["http://192.168.0.10:3000/", false],
      ["https://bestconvert.site/@vite/client", false],
      ["https://bestconvert.site/@react-refresh", false],
      ["https://bestconvert.site/src/App.tsx", false],
      ["https://bestconvert.site/api/v1/meta", false],
      ["https://bestconvert.site/?import", false],
    ] as const;

    for (const [rawUrl, expected] of cases) {
      const u = new URL(rawUrl);
      const loc: FakeLocation = {
        hostname: u.hostname,
        pathname: u.pathname,
        search: u.search,
        origin: u.origin,
        href: u.href,
      };
      expect(isTrackableUrl(loc)).toBe(expected);
      expect(evaluateInlineBrowserGuard(loc)).toBe(expected);
    }
  });

  it("strips private query parameters from page_location while preserving UTM attribution", () => {
    const safe = buildSafePageLocation({
      origin: "https://bestconvert.site",
      pathname: "/merge-pdf/",
      search: "?file=secret-tax-return.pdf&password=123&utm_source=newsletter&gclid=abc999&t=1730000000",
    });
    expect(safe.pagePath).toBe("/merge-pdf");
    expect(safe.pageLocation).toBe("https://bestconvert.site/merge-pdf?utm_source=newsletter&gclid=abc999");
    expect(safe.pageLocation).not.toContain("secret-tax-return");
    expect(safe.pageLocation).not.toContain("password");
  });

  it("deduplicates repeated page_view calls on rerender while tracking real route changes", () => {
    expect(trackPageView()).toBe(true);
    expect(trackPageView()).toBe(false);
    expect(gtagSpy).toHaveBeenCalledTimes(1);
    expect(gtagSpy).toHaveBeenLastCalledWith("event", "page_view", {
      send_to: "G-WGB9EGCRD6",
      page_path: "/merge-pdf",
      page_location: "https://bestconvert.site/merge-pdf",
      page_title: "Merge PDF Online Free — BestConvert",
    });

    installBrowserEnv("https://bestconvert.site/split-pdf", "Split PDF Online Free — BestConvert");
    expect(trackPageView()).toBe(true);
    expect(gtagSpy).toHaveBeenCalledTimes(1);

    // Navigating back to /merge-pdf fires a fresh page_view
    installBrowserEnv("https://bestconvert.site/merge-pdf", "Merge PDF Online Free — BestConvert");
    expect(trackPageView()).toBe(true);
    expect(gtagSpy).toHaveBeenCalledTimes(1);
  });

  it("never emits events on localhost or Vite internal paths", () => {
    const mergeTool = availableTools()[0]!;

    installBrowserEnv("http://localhost:3000/merge-pdf");
    expect(trackPageView()).toBe(false);
    expect(
      trackFileUpload({
        uploadId: "u-local",
        tool: mergeTool,
        fileCount: 2,
        totalSizeBytes: 20480,
      }),
    ).toBe(false);
    expect(gtagSpy).not.toHaveBeenCalled();

    installBrowserEnv("https://bestconvert.site/@vite/client");
    expect(trackPageView()).toBe(false);
    expect(gtagSpy).not.toHaveBeenCalled();
  });

  it("tracks deduplicated, PII-free funnel events across all 22 tools without key-event flags", () => {
    const tools = availableTools();
    expect(tools).toHaveLength(22);

    for (const tool of tools) {
      resetTrackingStateForTests();
      gtagSpy.mockClear();

      expect(
        trackFileUpload({
          uploadId: `up-${tool.slug}`,
          tool,
          fileCount: 2,
          totalSizeBytes: 1024 * 150,
          uploadRole: "primary",
        }),
      ).toBe(true);
      // Duplicate upload callback with same uploadId is suppressed
      expect(
        trackFileUpload({
          uploadId: `up-${tool.slug}`,
          tool,
          fileCount: 2,
          totalSizeBytes: 1024 * 150,
        }),
      ).toBe(false);

      expect(
        trackConversionStart({
          attemptId: `att-${tool.slug}`,
          tool,
          fileCount: tool.slug === "html-to-pdf" ? 0 : 1,
          totalSizeBytes: tool.slug === "html-to-pdf" ? 0 : 1024 * 150,
          inputMode: tool.slug === "html-to-pdf" ? "url" : "file",
        }),
      ).toBe(true);
      expect(
        trackConversionStart({
          attemptId: `att-${tool.slug}`,
          tool,
          fileCount: 1,
          totalSizeBytes: 1024 * 150,
        }),
      ).toBe(false);

      expect(
        trackConversionSuccess({
          attemptId: `att-${tool.slug}`,
          jobId: `job-${tool.slug}`,
          tool,
          fileCount: 1,
          outputSizeBytes: 1024 * 95,
          outputKind: resolveOutputKind(tool.slug === "pdf-to-jpg" ? "zip" : "single"),
        }),
      ).toBe(true);
      // Duplicate by jobId or attemptId is suppressed
      expect(
        trackConversionSuccess({
          attemptId: `att-${tool.slug}-other`,
          jobId: `job-${tool.slug}`,
          tool,
          fileCount: 1,
          outputSizeBytes: 1024 * 95,
          outputKind: "single",
        }),
      ).toBe(false);

      expect(
        trackFileDownload({
          jobId: `job-${tool.slug}`,
          tool,
          outputSizeBytes: 1024 * 95,
          outputKind: "single",
        }),
      ).toBe(true);
      expect(
        trackFileDownload({
          jobId: `job-${tool.slug}`,
          tool,
          outputSizeBytes: 1024 * 95,
          outputKind: "single",
        }),
      ).toBe(false);

      expect(
        trackConversionFailure({
          attemptId: `fail-${tool.slug}`,
          tool,
          fileCount: 1,
          errorCode: "File Too Large: confidential-payroll.pdf!",
          httpStatus: 413,
        }),
      ).toBe(true);
      expect(
        trackConversionFailure({
          attemptId: `fail-${tool.slug}`,
          tool,
          fileCount: 1,
          errorCode: "file_too_large",
          httpStatus: 413,
        }),
      ).toBe(false);

      expect(gtagSpy).toHaveBeenCalledTimes(5);

      for (const call of gtagSpy.mock.calls) {
        const [, eventName, payload] = call as [string, string, Record<string, unknown>];
        expect(["file_upload", "conversion_start", "conversion_success", "file_download", "conversion_failure"]).toContain(
          eventName,
        );
        expect(payload.tool_slug).toBe(tool.slug);
        expect(payload.tool_name).toBe(tool.name);
        expect(payload.tool_category).toBe(tool.category);
        expect(payload).not.toHaveProperty("filename");
        expect(payload).not.toHaveProperty("file_name");
        expect(payload).not.toHaveProperty("download_url");
        expect(payload).not.toHaveProperty("url");
        expect(payload).not.toHaveProperty("password");
        expect(payload).not.toHaveProperty("is_key_event");
      }
    }

    expect(sanitizeErrorCode("file_too_large")).toBe("file_too_large");
    expect(sanitizeErrorCode("")).toBe("processing_failed");
  });
});
