import React, { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError, type JobResult } from "@/lib/api";
import { resetTrackingStateForTests } from "@/lib/ga";
import { availableTools, getTool, type ToolDefinition } from "@/lib/tools";

const postFormMock = vi.fn();

vi.mock("@/lib/api", async () => {
  const actual = await vi.importActual<typeof import("@/lib/api")>("@/lib/api");
  return {
    ...actual,
    postForm: (...args: unknown[]) => postFormMock(...args),
  };
});

vi.mock("@/components/ui/Link", () => ({
  Link: ({ to, children, className }: { to: string; children: React.ReactNode; className?: string }) => (
    <a href={to} className={className}>
      {children}
    </a>
  ),
}));

import { ToolWorkspace } from "@/components/upload/ToolWorkspace";

const VALID_PDF_BYTES = new TextEncoder().encode("%PDF-1.4\n1 0 obj\n<<>>\nendobj\n%%EOF");
const VALID_JPG_BYTES = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46]);
const VALID_PNG_BYTES = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00]);
const VALID_ZIP_BYTES = new Uint8Array([0x50, 0x4b, 0x03, 0x04, 0x14, 0x00, 0x00, 0x00]);
const VALID_HTML_BYTES = new TextEncoder().encode("<!doctype html><html><body><p>Hello</p></body></html>");

function makeValidFilesForTool(tool: ToolDefinition): File[] {
  if (tool.slug === "merge-pdf") {
    return [
      new File([VALID_PDF_BYTES], "sensitive-contract-1.pdf", { type: "application/pdf" }),
      new File([VALID_PDF_BYTES], "sensitive-contract-2.pdf", { type: "application/pdf" }),
    ];
  }
  if (tool.slug === "jpg-to-pdf") {
    return [new File([VALID_JPG_BYTES], "private-id-photo.jpg", { type: "image/jpeg" })];
  }
  if (tool.slug === "word-to-pdf") {
    return [
      new File([VALID_ZIP_BYTES], "private-resume.docx", {
        type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      }),
    ];
  }
  if (tool.slug === "excel-to-pdf") {
    return [
      new File([VALID_ZIP_BYTES], "private-payroll.xlsx", {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      }),
    ];
  }
  if (tool.slug === "powerpoint-to-pdf") {
    return [
      new File([VALID_ZIP_BYTES], "private-board-deck.pptx", {
        type: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
      }),
    ];
  }
  if (tool.slug === "html-to-pdf") {
    return [new File([VALID_HTML_BYTES], "private-invoice.html", { type: "text/html" })];
  }
  return [new File([VALID_PDF_BYTES], "private-statement.pdf", { type: "application/pdf" })];
}

function makeFakeContentFileForTool(tool: ToolDefinition): { file: File; expectedCode: string } {
  if (tool.slug === "jpg-to-pdf") {
    return {
      file: new File(["not-a-jpeg-stream"], "spoofed-photo.jpg", { type: "image/jpeg" }),
      expectedCode: "invalid_image",
    };
  }
  if (tool.slug === "word-to-pdf") {
    return {
      file: new File(["not-a-zip-docx"], "spoofed-doc.docx", {
        type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      }),
      expectedCode: "unsupported_type",
    };
  }
  if (tool.slug === "excel-to-pdf") {
    return {
      file: new File(["not-a-zip-xlsx"], "spoofed-sheet.xlsx", {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      }),
      expectedCode: "unsupported_type",
    };
  }
  if (tool.slug === "powerpoint-to-pdf") {
    return {
      file: new File(["not-a-zip-pptx"], "spoofed-slides.pptx", {
        type: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
      }),
      expectedCode: "unsupported_type",
    };
  }
  if (tool.slug === "html-to-pdf") {
    return {
      file: new File([VALID_PDF_BYTES], "spoofed-page.html", { type: "text/html" }),
      expectedCode: "unsupported_type",
    };
  }
  return {
    file: new File(["corrupted-non-pdf-header"], "spoofed-document.pdf", { type: "application/pdf" }),
    expectedCode: "invalid_pdf",
  };
}

async function flushAsync(cycles = 4) {
  for (let i = 0; i < cycles; i++) {
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0));
    });
  }
}

function setReactInputValue(input: HTMLInputElement, value: string) {
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set;
  setter?.call(input, value);
  input.dispatchEvent(new Event("input", { bubbles: true }));
  input.dispatchEvent(new Event("change", { bubbles: true }));
}

function triggerFileInput(input: HTMLInputElement, files: File[]) {
  Object.defineProperty(input, "files", {
    configurable: true,
    value: files,
  });
  input.dispatchEvent(new Event("change", { bubbles: true }));
}

describe("ToolWorkspace end-to-end GA4 payload & validation audit across all 22 tools", () => {
  let container: HTMLDivElement;
  let root: Root;
  let gtagSpy: ReturnType<typeof vi.fn>;
  const originalLocation = window.location;
  const originalFetch = globalThis.fetch;
  const originalCreateObjectURL = URL.createObjectURL;
  const originalRevokeObjectURL = URL.revokeObjectURL;
  const originalImage = globalThis.Image;

  beforeEach(() => {
    (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
    resetTrackingStateForTests();
    postFormMock.mockReset();
    gtagSpy = vi.fn();

    Object.defineProperty(window, "location", {
      configurable: true,
      writable: true,
      value: {
        hostname: "bestconvert.site",
        pathname: "/merge-pdf",
        search: "",
        origin: "https://bestconvert.site",
        href: "https://bestconvert.site/merge-pdf",
      },
    });
    window.gtag = gtagSpy;

    URL.createObjectURL = vi.fn(() => "blob:https://bestconvert.site/mock-preview");
    URL.revokeObjectURL = vi.fn();

    class MockImage {
      naturalWidth = 300;
      naturalHeight = 120;
      width = 300;
      height = 120;
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;
      set src(_value: string) {
        queueMicrotask(() => this.onload?.());
      }
    }
    globalThis.Image = MockImage as unknown as typeof Image;

    globalThis.fetch = vi.fn(async () =>
      new Response(
        JSON.stringify({
          page: 1,
          page_count: 2,
          width: 612,
          height: 792,
          image: "data:image/png;base64,iVBORw0KGgo=",
          text_blocks: [],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      ),
    ) as unknown as typeof fetch;

    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(async () => {
    await act(async () => {
      root.unmount();
    });
    container.remove();
    resetTrackingStateForTests();
    Object.defineProperty(window, "location", {
      configurable: true,
      writable: true,
      value: originalLocation,
    });
    globalThis.fetch = originalFetch;
    URL.createObjectURL = originalCreateObjectURL;
    URL.revokeObjectURL = originalRevokeObjectURL;
    globalThis.Image = originalImage;
  });

  async function mountTool(tool: ToolDefinition) {
    window.location.pathname = `/${tool.slug}`;
    window.location.href = `https://bestconvert.site/${tool.slug}`;
    await act(async () => {
      root.render(<ToolWorkspace key={tool.slug} tool={tool} />);
    });
  }

  async function configureRequiredValidOptions(tool: ToolDefinition) {
    if (tool.slug === "split-pdf") {
      const rangeInput = container.querySelector<HTMLInputElement>("#page-ranges");
      expect(rangeInput).toBeTruthy();
      await act(async () => {
        setReactInputValue(rangeInput!, "1-2");
      });
    } else if (tool.slug === "protect-pdf") {
      const pwInput = container.querySelector<HTMLInputElement>("#protect-password");
      expect(pwInput).toBeTruthy();
      await act(async () => {
        setReactInputValue(pwInput!, "MySuperSecretPass!99");
      });
    } else if (tool.slug === "unlock-pdf") {
      const pwInput = container.querySelector<HTMLInputElement>("#unlock-password");
      const authCheckbox = container.querySelector<HTMLInputElement>('input[type="checkbox"]');
      expect(pwInput).toBeTruthy();
      expect(authCheckbox).toBeTruthy();
      await act(async () => {
        setReactInputValue(pwInput!, "KnownDocPass!42");
        authCheckbox!.click();
      });
    } else if (tool.slug === "edit-pdf") {
      const addTextBtn = Array.from(container.querySelectorAll("button")).find((btn) =>
        btn.textContent?.includes("Add Text"),
      );
      expect(addTextBtn).toBeTruthy();
      await act(async () => {
        addTextBtn!.click();
      });
    } else if (tool.slug === "sign-pdf") {
      const uploadModeBtn = Array.from(container.querySelectorAll("button")).find((btn) =>
        btn.textContent?.includes("Upload PNG/JPG"),
      );
      expect(uploadModeBtn).toBeTruthy();
      await act(async () => {
        uploadModeBtn!.click();
      });
      const sigInput = container.querySelector<HTMLInputElement>('input[type="file"]');
      expect(sigInput).toBeTruthy();
      const sigFile = new File([VALID_PNG_BYTES], "private-signature.png", { type: "image/png" });
      await act(async () => {
        triggerFileInput(sigInput!, [sigFile]);
      });
      await flushAsync();
      const placeBtn = Array.from(container.querySelectorAll("button")).find((btn) =>
        btn.textContent?.includes("Place signature on page"),
      );
      expect(placeBtn).toBeTruthy();
      await act(async () => {
        placeBtn!.click();
      });
    }
  }

  async function submitWorkspace(tool: ToolDefinition) {
    if (tool.slug === "edit-pdf" || tool.slug === "sign-pdf") {
      const actionBtn = Array.from(container.querySelectorAll("button")).find((btn) =>
        btn.textContent?.includes(tool.actionLabel),
      );
      expect(actionBtn).toBeTruthy();
      await act(async () => {
        actionBtn!.click();
      });
    } else {
      const form = container.querySelector("form");
      expect(form).toBeTruthy();
      await act(async () => {
        form!.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
      });
    }
    await flushAsync();
  }

  it("fires client-side conversion_failure with exact tool_slug, tool_name, tool_category, and error_code across all 22 tools", async () => {
    const tools = availableTools();
    expect(tools).toHaveLength(22);

    for (const tool of tools) {
      // Case A: Unsupported file extension
      resetTrackingStateForTests();
      gtagSpy.mockClear();
      await mountTool(tool);

      const fileInputA = container.querySelector<HTMLInputElement>('input[type="file"]')!;
      const badExtFile = new File(["binary"], "malware-archive.rar", { type: "application/x-rar-compressed" });
      await act(async () => {
        triggerFileInput(fileInputA, [badExtFile]);
      });
      await flushAsync();

      expect(gtagSpy).toHaveBeenCalledTimes(1);
      expect(gtagSpy).toHaveBeenLastCalledWith("event", "conversion_failure", {
        send_to: "G-WGB9EGCRD6",
        tool_slug: tool.slug,
        tool_name: tool.name,
        tool_category: tool.category,
        file_count: 1,
        error_code: "unsupported_type",
        failure_source: "client",
        http_status: 0,
      });

      // Case B: Oversized file (> 25 MB)
      resetTrackingStateForTests();
      gtagSpy.mockClear();
      await mountTool(tool);

      const fileInputB = container.querySelector<HTMLInputElement>('input[type="file"]')!;
      const oversizedSample = makeValidFilesForTool(tool)[0]!;
      Object.defineProperty(oversizedSample, "size", { value: 28 * 1024 * 1024 });
      await act(async () => {
        triggerFileInput(fileInputB, [oversizedSample]);
      });
      await flushAsync();

      expect(gtagSpy).toHaveBeenCalledTimes(1);
      expect(gtagSpy).toHaveBeenLastCalledWith("event", "conversion_failure", {
        send_to: "G-WGB9EGCRD6",
        tool_slug: tool.slug,
        tool_name: tool.name,
        tool_category: tool.category,
        file_count: 1,
        error_code: "file_too_large",
        failure_source: "client",
        http_status: 0,
      });

      // Case C: Spoofed / invalid file magic bytes (e.g. non-PDF renamed .pdf)
      resetTrackingStateForTests();
      gtagSpy.mockClear();
      await mountTool(tool);

      const fileInputC = container.querySelector<HTMLInputElement>('input[type="file"]')!;
      const { file: spoofedFile, expectedCode } = makeFakeContentFileForTool(tool);
      await act(async () => {
        triggerFileInput(fileInputC, [spoofedFile]);
      });
      await flushAsync();

      expect(gtagSpy).toHaveBeenCalledTimes(1);
      expect(gtagSpy).toHaveBeenLastCalledWith("event", "conversion_failure", {
        send_to: "G-WGB9EGCRD6",
        tool_slug: tool.slug,
        tool_name: tool.name,
        tool_category: tool.category,
        file_count: 1,
        error_code: expectedCode,
        failure_source: "client",
        http_status: 0,
      });
    }
  });

  it("traces real upload -> start -> server failure & server success -> deduplicated download payloads across all 22 tools", async () => {
    const tools = availableTools();
    expect(tools).toHaveLength(22);

    for (const tool of tools) {
      // 1. Server-side failure path
      resetTrackingStateForTests();
      gtagSpy.mockClear();
      postFormMock.mockRejectedValueOnce(new ApiError("too_many_pages", "This PDF exceeds 150 pages.", 400));

      await mountTool(tool);
      const dropInput = container.querySelector<HTMLInputElement>('input[type="file"]')!;
      await act(async () => {
        triggerFileInput(dropInput, makeValidFilesForTool(tool));
      });
      await flushAsync();
      await configureRequiredValidOptions(tool);
      await submitWorkspace(tool);

      const failEvents = gtagSpy.mock.calls.map((c) => [c[1], c[2]]) as [string, Record<string, unknown>][];
      const eventNamesOnFail = failEvents.map(([name]) => name);
      expect(eventNamesOnFail).toContain("file_upload");
      expect(eventNamesOnFail).toContain("conversion_start");
      expect(eventNamesOnFail).toContain("conversion_failure");

      const serverFailurePayload = failEvents.find(([name]) => name === "conversion_failure")?.[1];
      expect(serverFailurePayload).toMatchObject({
        send_to: "G-WGB9EGCRD6",
        tool_slug: tool.slug,
        tool_name: tool.name,
        tool_category: tool.category,
        error_code: "too_many_pages",
        failure_source: "server",
        http_status: 400,
      });

      // 2. Full success + deduplicated file_download path
      resetTrackingStateForTests();
      gtagSpy.mockClear();
      const mockResult: JobResult = {
        job_id: `job-${tool.slug}-1`,
        filename: `confidential-output-${tool.slug}.pdf`,
        media_type: "application/pdf",
        size_bytes: 64 * 1024,
        download_url: `/api/v1/jobs/job-${tool.slug}-1/download`,
        expires_in_seconds: 3600,
        meta: { output_kind: tool.slug === "pdf-to-jpg" ? "zip" : "single" },
      };
      postFormMock.mockResolvedValueOnce(mockResult);

      // Re-key render so workspace starts fresh
      await act(async () => {
        root.render(<div />);
      });
      await mountTool(tool);
      const dropInput2 = container.querySelector<HTMLInputElement>('input[type="file"]')!;
      await act(async () => {
        triggerFileInput(dropInput2, makeValidFilesForTool(tool));
      });
      await flushAsync();
      await configureRequiredValidOptions(tool);
      await submitWorkspace(tool);

      const downloadLink = container.querySelector<HTMLAnchorElement>('a[download]');
      expect(downloadLink).toBeTruthy();
      await act(async () => {
        downloadLink!.addEventListener("click", (e) => e.preventDefault());
        downloadLink!.click();
        downloadLink!.click(); // Second click on same job must be deduplicated
      });

      const okEvents = gtagSpy.mock.calls.map((c) => [c[1], c[2]]) as [string, Record<string, unknown>][];
      expect(okEvents.filter(([name]) => name === "conversion_start")).toHaveLength(1);
      expect(okEvents.filter(([name]) => name === "conversion_success")).toHaveLength(1);
      expect(okEvents.filter(([name]) => name === "file_download")).toHaveLength(1);

      for (const [, payload] of okEvents) {
        expect(payload.tool_slug).toBe(tool.slug);
        expect(payload.tool_name).toBe(tool.name);
        expect(payload.tool_category).toBe(tool.category);
        const serialized = JSON.stringify(payload);
        expect(serialized).not.toContain("private-");
        expect(serialized).not.toContain("sensitive-");
        expect(serialized).not.toContain("confidential-output");
        expect(serialized).not.toContain("MySuperSecretPass");
        expect(serialized).not.toContain("KnownDocPass");
      }
    }
  });

  it("deduplicates repeated submit clicks on unchanged invalid options, tracks watermark/preview failures, and blocks batch duplicates", async () => {
    // 1. Batch drop of 3 invalid files -> only 1 conversion_failure
    const merge = getTool("merge-pdf")!;
    await mountTool(merge);
    const mergeInput = container.querySelector<HTMLInputElement>('input[type="file"]')!;
    await act(async () => {
      triggerFileInput(mergeInput, [
        new File(["a"], "1.txt", { type: "text/plain" }),
        new File(["b"], "2.txt", { type: "text/plain" }),
        new File(["c"], "3.txt", { type: "text/plain" }),
      ]);
    });
    await flushAsync();
    expect(gtagSpy).toHaveBeenCalledTimes(1);

    // 2. Merge PDF with only 1 valid PDF -> clicking Submit 3 times fires too_few_files ONLY ONCE
    resetTrackingStateForTests();
    gtagSpy.mockClear();
    await act(async () => {
      triggerFileInput(mergeInput, [new File([VALID_PDF_BYTES], "only-one.pdf", { type: "application/pdf" })]);
    });
    await flushAsync();
    expect(gtagSpy).toHaveBeenCalledTimes(1); // file_upload

    await submitWorkspace(merge);
    await submitWorkspace(merge);
    await submitWorkspace(merge);
    const mergeFailures = gtagSpy.mock.calls.filter((c) => c[1] === "conversion_failure");
    expect(mergeFailures).toHaveLength(1);
    expect(mergeFailures[0]?.[2]).toMatchObject({
      tool_slug: "merge-pdf",
      error_code: "too_few_files",
      failure_source: "client",
    });

    // 3. HTML to PDF URL mode with blocked private URL -> invalid_url without leaking the URL
    resetTrackingStateForTests();
    gtagSpy.mockClear();
    const htmlTool = getTool("html-to-pdf")!;
    await mountTool(htmlTool);
    const webPageBtn = Array.from(container.querySelectorAll("button")).find((btn) =>
      btn.textContent?.includes("Web address"),
    )!;
    await act(async () => {
      webPageBtn.click();
    });
    const urlInput = container.querySelector<HTMLInputElement>("#html-url")!;
    await act(async () => {
      setReactInputValue(urlInput, "http://127.0.0.1:9000/secret-internal-panel");
    });
    await submitWorkspace(htmlTool);
    await submitWorkspace(htmlTool); // Duplicate click suppressed
    expect(gtagSpy).toHaveBeenCalledTimes(1);
    expect(gtagSpy).toHaveBeenLastCalledWith("event", "conversion_failure", {
      send_to: "G-WGB9EGCRD6",
      tool_slug: "html-to-pdf",
      tool_name: "HTML to PDF",
      tool_category: "convert",
      file_count: 0,
      error_code: "invalid_url",
      failure_source: "client",
      http_status: 0,
    });
    expect(JSON.stringify(gtagSpy.mock.calls)).not.toContain("secret-internal-panel");

    // 4. Watermark PDF invalid overlay image -> fires invalid_image conversion_failure and ZERO overlay file_upload
    resetTrackingStateForTests();
    gtagSpy.mockClear();
    const watermarkTool = getTool("watermark-pdf")!;
    await mountTool(watermarkTool);
    const wmPdfInput = container.querySelector<HTMLInputElement>('input[type="file"]')!;
    await act(async () => {
      triggerFileInput(wmPdfInput, [new File([VALID_PDF_BYTES], "doc.pdf", { type: "application/pdf" })]);
    });
    await flushAsync();
    const imgWatermarkBtn = Array.from(container.querySelectorAll("button")).find((btn) =>
      btn.textContent?.includes("Image watermark"),
    )!;
    await act(async () => {
      imgWatermarkBtn.click();
    });
    const wmImgInput = container.querySelector<HTMLInputElement>("#wm-image")!;
    await act(async () => {
      triggerFileInput(wmImgInput, [new File(["not-an-image"], "spoofed-logo.png", { type: "image/png" })]);
    });
    await flushAsync();

    const wmEvents = gtagSpy.mock.calls.map((c) => [c[1], c[2]]) as [string, Record<string, unknown>][];
    expect(wmEvents.filter(([n]) => n === "file_upload")).toHaveLength(1); // Only primary PDF, NOT invalid overlay
    expect(wmEvents.filter(([n]) => n === "conversion_failure")).toHaveLength(1);
    expect(wmEvents.find(([n]) => n === "conversion_failure")?.[1]).toMatchObject({
      tool_slug: "watermark-pdf",
      tool_name: "Watermark PDF",
      tool_category: "edit",
      error_code: "invalid_image",
      failure_source: "client",
    });

    // 5. Edit PDF preview endpoint rejecting encrypted PDF -> fires server conversion_failure with encrypted_pdf
    resetTrackingStateForTests();
    gtagSpy.mockClear();
    globalThis.fetch = vi.fn(async () =>
      new Response(
        JSON.stringify({ error: { code: "encrypted_pdf", message: "Unlock this PDF first." } }),
        { status: 400, headers: { "Content-Type": "application/json" } },
      ),
    ) as unknown as typeof fetch;

    const editTool = getTool("edit-pdf")!;
    await mountTool(editTool);
    const editInput = container.querySelector<HTMLInputElement>('input[type="file"]')!;
    await act(async () => {
      triggerFileInput(editInput, [new File([VALID_PDF_BYTES], "locked.pdf", { type: "application/pdf" })]);
    });
    await flushAsync();

    const editFailures = gtagSpy.mock.calls.filter((c) => c[1] === "conversion_failure");
    expect(editFailures).toHaveLength(1);
    expect(editFailures[0]?.[2]).toMatchObject({
      tool_slug: "edit-pdf",
      tool_name: "Edit PDF",
      tool_category: "edit",
      error_code: "encrypted_pdf",
      failure_source: "server",
      http_status: 400,
    });

    // 6. Sign PDF invalid signature image upload -> fires client conversion_failure without signature file_upload
    resetTrackingStateForTests();
    gtagSpy.mockClear();
    globalThis.fetch = vi.fn(async () =>
      new Response(
        JSON.stringify({
          page: 1,
          page_count: 1,
          width: 612,
          height: 792,
          image: "data:image/png;base64,iVBORw0KGgo=",
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      ),
    ) as unknown as typeof fetch;

    const signTool = getTool("sign-pdf")!;
    await mountTool(signTool);
    const signPdfInput = container.querySelector<HTMLInputElement>('input[type="file"]')!;
    await act(async () => {
      triggerFileInput(signPdfInput, [new File([VALID_PDF_BYTES], "agreement.pdf", { type: "application/pdf" })]);
    });
    await flushAsync();

    const uploadSigTab = Array.from(container.querySelectorAll("button")).find((btn) =>
      btn.textContent?.includes("Upload PNG/JPG"),
    )!;
    await act(async () => {
      uploadSigTab.click();
    });
    const sigFileInput = container.querySelector<HTMLInputElement>('input[type="file"]')!;
    await act(async () => {
      triggerFileInput(sigFileInput, [new File(["not-a-png"], "bad-sig.png", { type: "image/png" })]);
    });
    await flushAsync();

    const signEvents = gtagSpy.mock.calls.map((c) => [c[1], c[2]]) as [string, Record<string, unknown>][];
    expect(signEvents.filter(([n]) => n === "file_upload")).toHaveLength(1); // Only primary PDF
    expect(signEvents.filter(([n]) => n === "conversion_failure")).toHaveLength(1);
    expect(signEvents.find(([n]) => n === "conversion_failure")?.[1]).toMatchObject({
      tool_slug: "sign-pdf",
      tool_name: "Sign PDF",
      tool_category: "security",
      error_code: "invalid_image",
      failure_source: "client",
      http_status: 0,
    });
  });
});
