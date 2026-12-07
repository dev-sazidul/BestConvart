import { AdSlot } from "@/components/ads/AdSlot";
import { Link } from "@/components/ui/Link";
import { container, focusRing } from "@/lib/utils";

const link = `font-semibold text-primary underline-offset-2 hover:underline ${focusRing} rounded-sm`;

export function TermsPage() {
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
            Terms of Service
          </li>
        </ol>
      </nav>

      <header className="mt-6">
        <p className="text-sm font-semibold text-primary">Terms</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
          Terms of Service
        </h1>
        <p className="mt-2 text-xs text-muted">
          Last updated: December 6, 2026 · Applies to bestconvert.site (operated by BestConvert under{" "}
          <a
            href="https://futuresolutionai.com/"
            target="_blank"
            rel="noopener noreferrer"
            className={link}
          >
            FutureSolutionAI
          </a>
          )
        </p>
      </header>

      <AdSlot slot="content" className="mt-8" />

      <div className="mt-8 space-y-8 text-sm leading-7 text-muted">
        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-ink">1. Service overview</h2>
          <p>
            <strong className="font-semibold text-ink">BestConvert</strong> (<code>bestconvert.site</code>), built and maintained under{" "}
            <a
              href="https://futuresolutionai.com/"
              target="_blank"
              rel="noopener noreferrer"
              className={link}
            >
              FutureSolutionAI
            </a>
            , provides browser-accessible utilities for organizing, compressing, converting, editing, and securing PDF and Office documents. By accessing or using BestConvert, you agree to these Terms of Service and our{" "}
            <Link to="/privacy" className={link}>Privacy Policy</Link>.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-ink">
            2. File ownership, copyright, and user responsibility
          </h2>
          <p>
            You retain all ownership and intellectual property rights in the documents and images you upload and in the output files generated from them. BestConvert claims no ownership over your content.
          </p>
          <p>
            You are solely responsible for the files and URLs you submit. You represent that you own each file or hold lawful permission from the rights holder to upload, convert, modify, watermark, sign, or unlock it, and that doing so does not infringe copyright, confidentiality obligations, privacy rights, or applicable law.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-ink">3. Acceptable use and prohibited conduct</h2>
          <p>You agree not to misuse BestConvert or interfere with its infrastructure. Specifically, you must not:</p>
          <ul className="list-disc space-y-2 pl-5">
            <li>
              Upload malware, exploit payloads, decompression bombs, unlawful material, or another person&apos;s private or copyrighted documents without authorization.
            </li>
            <li>
              Use <Link to="/unlock-pdf" className={link}>Unlock PDF</Link> unless you know the valid password and have explicit authorization to remove encryption from that document.
            </li>
            <li>
              Use <Link to="/html-to-pdf" className={link}>HTML to PDF</Link> to probe private, loopback, internal, or restricted network endpoints, or render pages you do not have permission to copy.
            </li>
            <li>
              Attempt to bypass per-file size limits, task limits, page limits, worker concurrency queues, or Contact form rate limits through automated scraping or scripted abuse.
            </li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-ink">
            4. Conversion accuracy, formatting, and technical limitations
          </h2>
          <p>
            Every tool on BestConvert runs automated server-side document software without manual human review. Because PDFs, scans, and Office formats store layout data differently, BestConvert does not promise pixel-identical formatting or 100% lossless reconstruction:
          </p>
          <ul className="list-disc space-y-2 pl-5">
            <li>
              <strong className="font-semibold text-ink">Layout and font differences:</strong> Converting between PDF and Word, Excel, PowerPoint, or HTML can shift multi-column layouts, complex tables, or custom typography. When converting Office documents to PDF, fonts not installed on our Linux server are substituted automatically.
            </li>
            <li>
              <strong className="font-semibold text-ink">Scanned documents and OCR:</strong> <Link to="/pdf-to-word" className={link}>PDF to Word</Link> and <Link to="/pdf-to-excel" className={link}>PDF to Excel</Link> require selectable text; camera photos or flat scans should be processed with <Link to="/ocr-pdf" className={link}>OCR PDF</Link> first, and OCR recognition accuracy depends on scan clarity and installed Tesseract languages.
            </li>
            <li>
              <strong className="font-semibold text-ink">PDF/A verification scope:</strong> <Link to="/pdf-to-pdfa" className={link}>PDF to PDF/A</Link> converts files to PDF/A-1b, PDF/A-2b, or PDF/A-3b and checks for a PDF/A XMP marker, output intent, unencrypted status, and page count. This automated check is <strong className="font-semibold text-ink">not</strong> formal ISO 19005 compliance certification; users with strict legal, court, or archival mandates must validate output files independently (for example, with veraPDF).
            </li>
            <li>
              <strong className="font-semibold text-ink">Visual signatures only:</strong> <Link to="/sign-pdf" className={link}>Sign PDF</Link> embeds a drawn or uploaded visual signature image onto PDF pages. It does not issue cryptographic X.509 digital certificates, tamper-evident cryptographic seals, or regulated electronic-signature audit trails.
            </li>
            <li>
              <strong className="font-semibold text-ink">Best-effort compression and repair:</strong> <Link to="/compress-pdf" className={link}>Compress PDF</Link> cannot guarantee a specific target kilobyte size, and <Link to="/repair-pdf" className={link}>Repair PDF</Link> cannot recover every truncated or severely corrupted PDF. Always inspect your downloaded file before submitting, printing, or deleting your original.
            </li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-ink">
            5. Temporary retention and user backups
          </h2>
          <p>
            BestConvert is a transient processing utility, not a storage or backup service. Primary uploaded inputs, secondary overlay images (used in Watermark PDF, Sign PDF, or Edit PDF), and intermediate working files are deleted immediately after successful processing, while finished output files remain available for approximately 1 hour before scheduled cleanup removes the job folder. Although persistent container volumes preserve valid unexpired downloads across routine restarts, jobs can fail, time out, or expire—always maintain your own backup copies of original and downloaded files.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-ink">
            6. Service availability, limits, and changes
          </h2>
          <p>
            To keep tools responsive for all visitors, BestConvert enforces file size, file count, page count, image megapixel, worker concurrency, and processing timeout limits documented on <Link to="/help" className={link}>Help &amp; Limits</Link>. During peak traffic, tasks may wait briefly for an available worker slot or return a temporary busy error. We may update, modify, limit, or discontinue any tool, feature, or these Terms at any time by posting the revised version on this page.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-ink">
            7. Disclaimer of warranties and limitation of liability
          </h2>
          <p>
            BestConvert and all outputs are provided <strong className="font-semibold text-ink">&ldquo;as is&rdquo;</strong> and <strong className="font-semibold text-ink">&ldquo;as available&rdquo;</strong> without warranties of any kind, whether express or implied, including implied warranties of merchantability, fitness for a particular purpose, non-infringement, uninterrupted availability, or error-free conversion.
          </p>
          <p>
            To the fullest extent permitted by applicable law, BestConvert and FutureSolutionAI shall not be liable for any indirect, incidental, special, consequential, or exemplary damages, or for any loss of data, missed deadlines, rejected portal filings, or business interruption arising from your use of—or inability to use—the service.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-ink">8. Questions and reporting</h2>
          <p>
            If you have questions about these Terms of Service, need to report abuse, or spotted a technical issue, contact us through our{" "}
            <Link to="/contact" className={link}>Contact page</Link>. You can also learn more about our team on the{" "}
            <Link to="/about" className={link}>About page</Link> and review file rules on{" "}
            <Link to="/help" className={link}>Help &amp; Limits</Link>.
          </p>
        </section>
      </div>
    </article>
  );
}
