import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { defaultLimits } from "@/lib/api";
import {
  defaultOptions,
  validateContentDetailed,
  validateIncomingFilesDetailed,
  validateOptionsDetailed,
  validateOverlayImageDetailed,
  validateReadyDetailed,
} from "@/lib/files";
import {
  ANALYTICS_BROWSER_GUARD_IIFE,
  ANALYTICS_HOST_GUARD_IIFE,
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
import { availableTools, getTool } from "@/lib/tools";

type FakeLocation = {
  hostname: string;
  pathname: string;
  search: string;
  origin: string;
  href: string;
};

function evaluateInlineGuard(expression: string, loc: FakeLocation): boolean {
  const fn = new Function("window", `return ${expression};`);
  return Boolean(fn({ location: loc }));
}

describe("GA4 tracking, error codes, and production host/path filters", () => {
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

  it("keeps inline RootLayout host and host+path guards aligned with ga.ts", () => {
    const cases = [
      ["https://bestconvert.site/", true, true],
      ["https://bestconvert.site/merge-pdf?utm_source=google", true, true],
      ["http://localhost:3000/merge-pdf", false, false],
      ["http://127.0.0.1:5173/", false, false],
      ["http://192.168.0.10:3000/", false, false],
      // On production host + blocked 404 path: gtag host bootstrap initializes (send_page_view: false)
      // so later SPA navigation works, while Clarity & event dispatch remain blocked on that path.
      ["https://bestconvert.site/@vite/client", true, false],
      ["https://bestconvert.site/@react-refresh", true, false],
      ["https://bestconvert.site/src/App.tsx", true, false],
      ["https://bestconvert.site/api/v1/meta", true, false],
      ["https://bestconvert.site/?import", true, false],
    ] as const;

    for (const [rawUrl, expectedHostOk, expectedFullOk] of cases) {
      const u = new URL(rawUrl);
      const loc: FakeLocation = {
        hostname: u.hostname,
        pathname: u.pathname,
        search: u.search,
        origin: u.origin,
        href: u.href,
      };
      expect(isProductionTrackableHost(loc.hostname)).toBe(expectedHostOk);
      expect(evaluateInlineGuard(ANALYTICS_HOST_GUARD_IIFE, loc)).toBe(expectedHostOk);
      expect(isTrackableUrl(loc)).toBe(expectedFullOk);
      expect(evaluateInlineGuard(ANALYTICS_BROWSER_GUARD_IIFE, loc)).toBe(expectedFullOk);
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

  it("produces structured, filename-free ValidationErrorCode values for every client validation rule", async () => {
    const merge = getTool("merge-pdf")!;
    const split = getTool("split-pdf")!;
    const jpgToPdf = getTool("jpg-to-pdf")!;
    const wordToPdf = getTool("word-to-pdf")!;
    const htmlToPdf = getTool("html-to-pdf")!;
    const protectPdf = getTool("protect-pdf")!;
    const unlockPdf = getTool("unlock-pdf")!;
    const watermarkPdf = getTool("watermark-pdf")!;

    const txt = new File(["hello"], "secret-payroll.txt", { type: "text/plain" });
    expect(validateIncomingFilesDetailed([txt], [], merge, defaultLimits).errorCode).toBe("unsupported_type");

    const emptyPdf = new File([], "empty.pdf", { type: "application/pdf" });
    expect(validateIncomingFilesDetailed([emptyPdf], [], merge, defaultLimits).errorCode).toBe("empty_upload");

    const hugePdf = new File(["%PDF-1.4"], "huge-report.pdf", { type: "application/pdf" });
    Object.defineProperty(hugePdf, "size", { value: 26 * 1024 * 1024 });
    expect(validateIncomingFilesDetailed([hugePdf], [], merge, defaultLimits).errorCode).toBe("file_too_large");

    const mediumA = new File(["%PDF-1.4"], "a.pdf", { type: "application/pdf" });
    const mediumB = new File(["%PDF-1.4"], "b.pdf", { type: "application/pdf" });
    Object.defineProperty(mediumA, "size", { value: 90 * 1024 * 1024 });
    Object.defineProperty(mediumB, "size", { value: 20 * 1024 * 1024 });
    expect(validateIncomingFilesDetailed([mediumB], [mediumA], merge, defaultLimits).errorCode).toBe(
      "total_too_large",
    );

    const singleExisting = [new File(["%PDF-1.4"], "1.pdf", { type: "application/pdf" })];
    expect(validateIncomingFilesDetailed(singleExisting, singleExisting, split, defaultLimits).errorCode).toBe(
      "too_many_files",
    );

    const fakePdf = new File(["not-pdf-bytes"], "fake.pdf", { type: "application/pdf" });
    expect((await validateContentDetailed(fakePdf, merge))?.code).toBe("invalid_pdf");

    const fakeJpg = new File(["not-jpeg"], "fake.jpg", { type: "image/jpeg" });
    expect((await validateContentDetailed(fakeJpg, jpgToPdf))?.code).toBe("invalid_image");

    const fakeDocx = new File(["not-zip"], "fake.docx", {
      type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    });
    expect((await validateContentDetailed(fakeDocx, wordToPdf))?.code).toBe("unsupported_type");

    expect(validateReadyDetailed(singleExisting, merge, defaultLimits)?.code).toBe("too_few_files");
    expect(validateReadyDetailed([], split, defaultLimits)?.code).toBe("empty_upload");

    expect(validateOptionsDetailed(split, { ...defaultOptions, splitMode: "ranges", ranges: "" })?.code).toBe(
      "invalid_range",
    );
    expect(
      validateOptionsDetailed(split, { ...defaultOptions, splitMode: "ranges", ranges: "1-160" }, defaultLimits)?.code,
    ).toBe("too_many_pages");
    expect(
      validateOptionsDetailed(htmlToPdf, {
        ...defaultOptions,
        htmlSource: "url",
        htmlUrl: "http://127.0.0.1:8080/private",
      })?.code,
    ).toBe("invalid_url");
    expect(validateOptionsDetailed(protectPdf, { ...defaultOptions, password: "" })?.code).toBe("invalid_password");
    expect(validateOptionsDetailed(unlockPdf, { ...defaultOptions, unlockAuthorized: false })?.code).toBe(
      "authorization_required",
    );
    expect(
      validateOptionsDetailed(unlockPdf, { ...defaultOptions, unlockAuthorized: true, password: "" })?.code,
    ).toBe("invalid_password");
    expect(
      validateOptionsDetailed(watermarkPdf, { ...defaultOptions, watermarkMode: "image", watermarkImage: null })?.code,
    ).toBe("invalid_option");

    const gifOverlay = new File(["GIF89a"], "anim.gif", { type: "image/gif" });
    expect(validateOverlayImageDetailed(gifOverlay, defaultLimits)?.code).toBe("unsupported_type");

    // sanitizeErrorCode preserves structured codes and strips raw user messages containing filenames
    expect(sanitizeErrorCode("invalid_pdf")).toBe("invalid_pdf");
    expect(sanitizeErrorCode("file_too_large")).toBe("file_too_large");
    expect(sanitizeErrorCode("encrypted_pdf")).toBe("encrypted_pdf");
    expect(sanitizeErrorCode("File Too Large: confidential-payroll.pdf!")).toBe("processing_failed");
    expect(sanitizeErrorCode("“my_tax_2026.docx” isn't a Word file.")).toBe("processing_failed");
  });

  it("tracks deduplicated, PII-free client & server funnel events across all 22 tools without key-event flags", () => {
    const tools = availableTools();
    expect(tools).toHaveLength(22);

    for (const tool of tools) {
      resetTrackingStateForTests();
      gtagSpy.mockClear();

      // 1. Client-side validation failure
      expect(
        trackConversionFailure({
          attemptId: `client-fail-${tool.slug}`,
          tool,
          fileCount: 1,
          errorCode: "file_too_large",
          failureSource: "client",
          httpStatus: 0,
        }),
      ).toBe(true);
      expect(
        trackConversionFailure({
          attemptId: `client-fail-${tool.slug}`,
          tool,
          fileCount: 1,
          errorCode: "file_too_large",
          failureSource: "client",
          httpStatus: 0,
        }),
      ).toBe(false);

      // 2. Valid file upload
      expect(
        trackFileUpload({
          uploadId: `up-${tool.slug}`,
          tool,
          fileCount: 2,
          totalSizeBytes: 1024 * 150,
          uploadRole: "primary",
        }),
      ).toBe(true);
      expect(
        trackFileUpload({
          uploadId: `up-${tool.slug}`,
          tool,
          fileCount: 2,
          totalSizeBytes: 1024 * 150,
        }),
      ).toBe(false);

      // 3. Conversion start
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

      // 4. Conversion success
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

      // 5. File download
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

      // 6. Server-side conversion failure
      expect(
        trackConversionFailure({
          attemptId: `server-fail-${tool.slug}`,
          tool,
          fileCount: 1,
          errorCode: "too_many_pages",
          failureSource: "server",
          httpStatus: 400,
        }),
      ).toBe(true);
      expect(
        trackConversionFailure({
          attemptId: `server-fail-${tool.slug}`,
          tool,
          fileCount: 1,
          errorCode: "too_many_pages",
          failureSource: "server",
          httpStatus: 400,
        }),
      ).toBe(false);

      expect(gtagSpy).toHaveBeenCalledTimes(6);

      const clientFailPayload = gtagSpy.mock.calls[0]?.[2] as Record<string, unknown>;
      expect(clientFailPayload).toMatchObject({
        send_to: "G-WGB9EGCRD6",
        tool_slug: tool.slug,
        tool_name: tool.name,
        tool_category: tool.category,
        error_code: "file_too_large",
        failure_source: "client",
        http_status: 0,
      });

      const serverFailPayload = gtagSpy.mock.calls[5]?.[2] as Record<string, unknown>;
      expect(serverFailPayload).toMatchObject({
        send_to: "G-WGB9EGCRD6",
        tool_slug: tool.slug,
        tool_name: tool.name,
        tool_category: tool.category,
        error_code: "too_many_pages",
        failure_source: "server",
        http_status: 400,
      });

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
  });
});
