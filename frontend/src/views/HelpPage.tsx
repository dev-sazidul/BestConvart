"use client";

import { AdSlot } from "@/components/ads/AdSlot";
import { useLimits } from "@/components/limits/LimitsProvider";
import { Link } from "@/components/ui/Link";
import { helpFaqs } from "@/lib/help-faq";
import { container, focusRing } from "@/lib/utils";

const link = `font-semibold text-primary underline-offset-2 hover:underline ${focusRing} rounded-sm`;

export function HelpPage() {
  const limits = useLimits();
  const hours = Math.max(1, Math.round(limits.job_ttl_seconds / 3600));
  const ttlLabel = hours === 1 ? "about 1 hour" : `about ${hours} hours`;

  return (
    <article className={`${container} max-w-3xl py-12`}>
      <nav className="text-sm text-muted" aria-label="Breadcrumb">
        <ol className="flex flex-wrap items-center gap-x-2">
          <li>
            <Link to="/" className={`hover:text-primary ${focusRing} rounded-sm`}>
              Home
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li className="text-ink" aria-current="page">
            Help &amp; Limits
          </li>
        </ol>
      </nav>

      <header className="mt-6">
        <p className="text-sm font-semibold text-primary">Help Center</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
          How BestConvert works
        </h1>
        <p className="mt-3 text-base leading-7 text-muted">
          Reference guide for all 22 PDF and document tools on{" "}
          <span className="font-medium text-ink">bestconvert.site</span>, including per-tool file limits, supported formats, download rules, temporary storage, and troubleshooting.
        </p>
      </header>

      <ol className="mt-6 space-y-2.5 rounded-2xl border border-line bg-white p-5 text-sm leading-6 text-ink">
        <li>
          <strong>1. Pick a tool and add your files:</strong> Choose any of the{" "}
          <Link to="/tools" className={link}>22 available tools</Link>. Every file is verified from its binary contents, not just its filename extension.
        </li>
        <li>
          <strong>2. Adjust options:</strong> Set page order, custom ranges, compression profile, DPI, paper layout, watermark/signature placement, or password settings.
        </li>
        <li>
          <strong>3. Download your result:</strong> Primary uploaded inputs are removed right after processing completes, and your finished output stays ready to download for {ttlLabel}.
        </li>
      </ol>

      <AdSlot slot="content" className="mt-8" />

      <section className="mt-10 space-y-4">
        <h2 className="text-xl font-semibold text-ink">All 22 Tools &amp; Per-Tool Limits</h2>
        <p className="text-sm leading-6 text-muted">
          Individual uploaded files can be up to <strong className="font-semibold text-ink">{limits.max_file_size_mb} MB</strong> each, and standard PDF inputs support up to <strong className="font-semibold text-ink">{limits.max_pages} pages</strong>. Exact file-count, page-count, and format rules depend on the tool:
        </p>

        <div className="space-y-4 text-sm leading-6 text-muted">
          <div className="rounded-2xl border border-line bg-white p-5">
            <h3 className="font-semibold text-ink">
              Multi-file tools (up to {limits.max_files} files &amp; {limits.max_total_size_mb} MB total per task)
            </h3>
            <ul className="mt-2.5 list-disc space-y-2 pl-5">
              <li>
                <Link to="/merge-pdf" className={link}>Merge PDF</Link> — Combine <strong>2 to {limits.max_files}</strong> PDFs ({limits.max_file_size_mb} MB and {limits.max_pages} pages checked per individual input PDF; the combined output PDF may exceed {limits.max_pages} pages).
              </li>
              <li>
                <Link to="/compress-pdf" className={link}>Compress PDF</Link> — Optimize <strong>1 to {limits.max_files}</strong> PDFs (up to {limits.max_pages} pages each) using <em>High quality</em>, <em>Recommended</em>, or <em>Smallest size</em>.
              </li>
              <li>
                <Link to="/rotate-pdf" className={link}>Rotate PDF</Link> — Turn <strong>1 to {limits.max_files}</strong> PDFs (up to {limits.max_pages} pages each) clockwise by 90°, 180°, or 270° across all pages or selected page numbers.
              </li>
              <li>
                <Link to="/jpg-to-pdf" className={link}>JPG to PDF</Link> — Compile <strong>1 to {Math.min(limits.max_files, limits.max_pages)}</strong> genuine <code>.jpg</code> / <code>.jpeg</code> photos (1 page per image, up to 40 megapixels and {limits.max_file_size_mb} MB each) onto <em>Fit image</em>, <em>A4</em>, or <em>Letter</em> pages. PNG, WebP, and HEIC files are rejected.
              </li>
            </ul>
          </div>

          <div className="rounded-2xl border border-line bg-white p-5">
            <h3 className="font-semibold text-ink">
              Single-file PDF tools (1 PDF per task, up to {limits.max_file_size_mb} MB &amp; {limits.max_pages} pages)
            </h3>
            <ul className="mt-2.5 list-disc space-y-2 pl-5">
              <li>
                <Link to="/split-pdf" className={link}>Split PDF</Link> — 1 PDF up to {limits.max_pages} input pages using <em>Page ranges</em>, <em>Every page</em>, or <em>Fixed interval</em>. Custom ranges also enforce a <strong>{limits.max_pages} total extracted-page</strong> cap per task.
              </li>
              <li>
                <Link to="/pdf-to-jpg" className={link}>PDF to JPG</Link> — 1 PDF rendered at 96, 150, or 200 DPI across all pages or a custom range (oversized pages above 40 megapixels are scaled down safely).
              </li>
              <li>
                <Link to="/pdf-to-word" className={link}>PDF to Word</Link>,{" "}
                <Link to="/pdf-to-excel" className={link}>PDF to Excel</Link>, and{" "}
                <Link to="/pdf-to-powerpoint" className={link}>PDF to PowerPoint</Link> — 1 PDF exported to <code>.docx</code>, <code>.xlsx</code>, or <code>.pptx</code>. Editable text and table extraction require selectable text (PowerPoint also offers a <em>Picture</em> slide mode).
              </li>
              <li>
                <Link to="/pdf-to-pdfa" className={link}>PDF to PDF/A</Link> — 1 PDF converted to PDF/A-1b, PDF/A-2b, or PDF/A-3b with automated PDF/A marker, sRGB output-intent, and structure checks (not formal ISO 19005 certification).
              </li>
              <li>
                <Link to="/edit-pdf" className={link}>Edit PDF</Link>,{" "}
                <Link to="/watermark-pdf" className={link}>Watermark PDF</Link>, and{" "}
                <Link to="/sign-pdf" className={link}>Sign PDF</Link> — 1 PDF plus secondary PNG/JPG overlay uploads: up to <strong>{Math.max(0, limits.max_files - 1)} added images</strong> in Edit PDF ({limits.max_files} files total), 1 watermark image in Watermark PDF, or 1 signature image in Sign PDF (each up to 40 megapixels and {limits.max_file_size_mb} MB, within {limits.max_total_size_mb} MB total).
              </li>
              <li>
                <Link to="/page-numbers" className={link}>Page numbers</Link> and{" "}
                <Link to="/ocr-pdf" className={link}>OCR PDF</Link> — 1 PDF per task. OCR PDF runs Tesseract optical character recognition at 150 or 200 DPI on all pages or a custom range.
              </li>
              <li>
                <Link to="/protect-pdf" className={link}>Protect PDF</Link> and{" "}
                <Link to="/unlock-pdf" className={link}>Unlock PDF</Link> — 1 PDF per task. Protect PDF applies AES-256 passwords and permissions to an unencrypted PDF; Unlock PDF accepts 1 encrypted PDF up to {limits.max_pages} pages when you supply the known password and confirm authorization.
              </li>
              <li>
                <Link to="/repair-pdf" className={link}>Repair PDF</Link> — 1 damaged <code>%PDF</code> file up to {limits.max_file_size_mb} MB using cross-reference rebuilding and Ghostscript recovery (recovered output validated up to {limits.max_pages} pages).
              </li>
            </ul>
          </div>

          <div className="rounded-2xl border border-line bg-white p-5">
            <h3 className="font-semibold text-ink">
              Single-file Office &amp; HTML converters (1 file per task, up to {limits.max_file_size_mb} MB)
            </h3>
            <ul className="mt-2.5 list-disc space-y-2 pl-5">
              <li>
                <Link to="/word-to-pdf" className={link}>Word to PDF</Link> (<code>.doc</code>, <code>.docx</code>),{" "}
                <Link to="/excel-to-pdf" className={link}>Excel to PDF</Link> (<code>.xls</code>, <code>.xlsx</code>), and{" "}
                <Link to="/powerpoint-to-pdf" className={link}>PowerPoint to PDF</Link> (<code>.ppt</code>, <code>.pptx</code>) — 1 genuine Office file converted via headless LibreOffice with macros disabled; fonts missing on the server are substituted automatically.
              </li>
              <li>
                <Link to="/html-to-pdf" className={link}>HTML to PDF</Link> — Upload 1 <code>.html</code> / <code>.htm</code> file up to {limits.max_file_size_mb} MB (rendered offline with scripts and network requests disabled) <strong>or</strong> enter a public <code>http://</code> / <code>https://</code> URL (up to a <strong>{limits.max_html_url_response_mb ?? 10} MB</strong> per-response limit and {limits.max_total_size_mb} MB cumulative resource cap; private, local, and loopback addresses are blocked).
              </li>
            </ul>
          </div>
        </div>
      </section>

      <section className="mt-10 space-y-3">
        <h2 className="text-xl font-semibold text-ink">Downloads &amp; Temporary File Retention</h2>
        <ul className="list-disc space-y-2 pl-5 text-sm leading-6 text-muted">
          <li>
            <strong className="font-semibold text-ink">Direct files vs. ZIP archives:</strong> Single-output tasks download directly (<code>.pdf</code>, <code>.docx</code>, <code>.xlsx</code>, <code>.pptx</code>, or <code>.jpg</code>). Multi-output tasks—such as splitting into separate PDFs, compressing or rotating 2+ files at once, or rendering 2+ JPG pages—download automatically as a <code>.zip</code> archive.
          </li>
          <li>
            <strong className="font-semibold text-ink">Cleanup timeline:</strong> Primary uploaded inputs, secondary overlay images (in Watermark PDF, Sign PDF, and Edit PDF), intermediate working parts, and isolated converter temp folders are deleted right after processing succeeds, and page previews in Edit PDF / Sign PDF are deleted immediately. Finished downloads remain available for {ttlLabel} and are swept by a cleanup loop running every 5 minutes (with automatic retry on transient deletion errors).
          </li>
          <li>
            <strong className="font-semibold text-ink">Restarts &amp; failed tasks:</strong> Failed or cancelled tasks discard their job folder automatically. Production storage runs on a persistent Docker volume so valid, unexpired downloads remain reachable across routine container restarts until their {ttlLabel} window expires. See our <Link to="/privacy" className={link}>Privacy Policy</Link> for full details.
          </li>
        </ul>
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-semibold text-ink">Troubleshooting &amp; Workflow Guides</h2>
        <div className="mt-4 space-y-4 text-sm leading-6 text-muted">
          <div className="rounded-2xl border border-line bg-white p-4">
            <h3 className="font-semibold text-ink">My PDF is password-protected or fails during upload</h3>
            <p className="mt-1">
              Every tool except <Link to="/unlock-pdf" className={link}>Unlock PDF</Link> rejects encrypted PDFs—if you know the password and have permission, unlock it first. If an unencrypted PDF has a broken cross-reference table or truncated trailer, run it through{" "}
              <Link to="/repair-pdf" className={link}>Repair PDF</Link> before retrying.
            </p>
          </div>
          <div className="rounded-2xl border border-line bg-white p-4">
            <h3 className="font-semibold text-ink">Converted Word or Excel files are missing text from scanned pages</h3>
            <p className="mt-1">
              <Link to="/pdf-to-word" className={link}>PDF to Word</Link> and{" "}
              <Link to="/pdf-to-excel" className={link}>PDF to Excel</Link> read selectable text and ruled vector tables. For camera scans, run{" "}
              <Link to="/ocr-pdf" className={link}>OCR PDF</Link> first, and see our guide on{" "}
              <Link to="/blog/convert-pdf-tables-to-excel-cleanly" className={link}>converting PDF tables to Excel cleanly</Link>.
            </p>
          </div>
          <div className="rounded-2xl border border-line bg-white p-4">
            <h3 className="font-semibold text-ink">My compressed PDF is still over 100 KB or 200 KB</h3>
            <p className="mt-1">
              Choose <strong>Smallest size</strong> in <Link to="/compress-pdf" className={link}>Compress PDF</Link>, extract only required pages first with <Link to="/split-pdf" className={link}>Split PDF</Link>, or follow our guides on{" "}
              <Link to="/blog/compress-pdf-under-100kb-200kb" className={link}>compressing PDFs under 100KB or 200KB</Link> and{" "}
              <Link to="/blog/how-to-split-pdf-extract-pages-securely" className={link}>splitting PDF pages cleanly</Link>.
            </p>
          </div>
          <div className="rounded-2xl border border-line bg-white p-4">
            <h3 className="font-semibold text-ink">Fonts shifted in Word to PDF, or photos need layout prep</h3>
            <p className="mt-1">
              Review our step-by-step tutorials on{" "}
              <Link to="/blog/convert-word-to-pdf-without-formatting-issues" className={link}>converting Word to PDF without formatting shifts</Link>,{" "}
              <Link to="/blog/prepare-jpg-images-before-merging-pdf" className={link}>preparing JPG images before creating a PDF</Link>, and{" "}
              <Link to="/blog/pdf-vs-pdfa-long-term-archiving-guide" className={link}>choosing PDF/A levels for archiving</Link>.
            </p>
          </div>
        </div>
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-semibold text-ink">Frequently Asked Questions</h2>
        <div className="mt-4 space-y-5 text-sm leading-6">
          {helpFaqs.map((faq) => (
            <div key={faq.question}>
              <h3 className="font-semibold text-ink">{faq.question}</h3>
              <p className="mt-1 text-muted">{faq.answer}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-10 border-t border-line pt-6 text-sm leading-6 text-muted">
        <h2 className="text-base font-semibold text-ink">Contact Support</h2>
        <p className="mt-1.5">
          Still stuck or found a bug? Submit the tool name, file format, approximate file size, and any error message on our{" "}
          <Link to="/contact" className={link}>Contact page</Link>. Each submission returns a Reference ID and is logged for review by our team (please do not include confidential document contents or passwords; fixed response times are not guaranteed).
        </p>
      </section>
    </article>
  );
}
