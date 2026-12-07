import { AdSlot } from "@/components/ads/AdSlot";
import { EcosystemTools } from "@/components/layout/EcosystemTools";
import { Link } from "@/components/ui/Link";
import { container, focusRing } from "@/lib/utils";

const link = `font-semibold text-primary underline-offset-2 hover:underline ${focusRing} rounded-sm`;

export function AboutPage() {
  return (
    <article className={`${container} max-w-3xl py-12`}>
      <p className="text-sm font-semibold text-primary">About</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
        About BestConvert
      </h1>
      <p className="mt-3 text-base leading-7 text-muted">
        Practical, transparent online PDF and document tools built for everyday work on{" "}
        <span className="font-medium text-ink">bestconvert.site</span>.
      </p>

      <AdSlot slot="content" className="mt-8" />

      <div className="mt-8 space-y-8 text-sm leading-7 text-muted">
        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-ink">What BestConvert is</h2>
          <p>
            BestConvert is a free web-based PDF and document utility platform launched in 2026 in Dhaka, Bangladesh, by founder{" "}
            <span className="font-medium text-ink">Md. Sazidul Islam</span> under{" "}
            <a
              href="https://futuresolutionai.com/"
              target="_blank"
              rel="noopener noreferrer"
              className={link}
            >
              FutureSolutionAI
            </a>
            . It solves a common everyday frustration: needing to merge application files, shrink an oversized scan for an upload portal, fix rotated pages, or convert an Office document without installing heavy desktop software, creating an account, or receiving watermarked pages.
          </p>
          <dl className="mt-4 grid gap-3 rounded-2xl border border-line bg-white p-5 sm:grid-cols-2">
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-muted">Product</dt>
              <dd className="mt-0.5 font-medium text-ink">BestConvert (bestconvert.site)</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-muted">Parent Studio</dt>
              <dd className="mt-0.5 font-medium text-ink">
                <a
                  href="https://futuresolutionai.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={link}
                >
                  FutureSolutionAI
                </a>
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-muted">Founder</dt>
              <dd className="mt-0.5 font-medium text-ink">Md. Sazidul Islam</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-muted">Founded &amp; Location</dt>
              <dd className="mt-0.5 font-medium text-ink">2026 · Dhaka, Bangladesh</dd>
            </div>
          </dl>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-ink">Our mission</h2>
          <p>
            Our mission is to make routine PDF and document tasks fast, understandable, and accessible from any desktop or mobile browser. Instead of hiding simple tasks behind registration walls, confusing subscription prompts, or vague marketing claims, BestConvert focuses on clear step-by-step workflows, upfront file limits, and honest guidance on how each tool processes your document.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-ink">Our 22 PDF tools</h2>
          <p>
            All <Link to="/tools" className={link}>22 tools on BestConvert</Link> perform real server-side document processing grouped around practical workflows:
          </p>
          <ul className="list-disc space-y-2 pl-5">
            <li>
              <strong className="font-semibold text-ink">PDF organization:</strong> Combine multiple files in order with{" "}
              <Link to="/merge-pdf" className={link}>Merge PDF</Link>, extract page ranges or single-page files with{" "}
              <Link to="/split-pdf" className={link}>Split PDF</Link>, and fix sideways scans clockwise with{" "}
              <Link to="/rotate-pdf" className={link}>Rotate PDF</Link>.
            </li>
            <li>
              <strong className="font-semibold text-ink">PDF compression &amp; optimization:</strong> Reduce image-heavy document sizes with{" "}
              <Link to="/compress-pdf" className={link}>Compress PDF</Link>, embed a searchable text layer into scanned pages using{" "}
              <Link to="/ocr-pdf" className={link}>OCR PDF</Link>, and attempt structural cross-reference or Ghostscript recovery on damaged files with{" "}
              <Link to="/repair-pdf" className={link}>Repair PDF</Link>.
            </li>
            <li>
              <strong className="font-semibold text-ink">PDF conversion:</strong> Convert{" "}
              <Link to="/word-to-pdf" className={link}>Word</Link>,{" "}
              <Link to="/excel-to-pdf" className={link}>Excel</Link>,{" "}
              <Link to="/powerpoint-to-pdf" className={link}>PowerPoint</Link>, and{" "}
              <Link to="/html-to-pdf" className={link}>HTML</Link> into PDFs, or export PDFs to editable{" "}
              <Link to="/pdf-to-word" className={link}>Word</Link>,{" "}
              <Link to="/pdf-to-excel" className={link}>Excel</Link>,{" "}
              <Link to="/pdf-to-powerpoint" className={link}>PowerPoint</Link>, and archival{" "}
              <Link to="/pdf-to-pdfa" className={link}>PDF/A</Link> formats.
            </li>
            <li>
              <strong className="font-semibold text-ink">Image and PDF conversion:</strong> Render pages into RGB images with{" "}
              <Link to="/pdf-to-jpg" className={link}>PDF to JPG</Link>, or compile up to 20 JPEG photos onto fitted, A4, or Letter pages with{" "}
              <Link to="/jpg-to-pdf" className={link}>JPG to PDF</Link>.
            </li>
            <li>
              <strong className="font-semibold text-ink">PDF editing:</strong> Preview pages and add text, images, highlights, or text replacements in{" "}
              <Link to="/edit-pdf" className={link}>Edit PDF</Link>, stamp custom text or logo overlays with{" "}
              <Link to="/watermark-pdf" className={link}>Watermark PDF</Link>, and insert formatted margins with{" "}
              <Link to="/page-numbers" className={link}>Page numbers</Link>.
            </li>
            <li>
              <strong className="font-semibold text-ink">PDF security:</strong> Apply AES-256 encryption and permission controls with{" "}
              <Link to="/protect-pdf" className={link}>Protect PDF</Link>, remove a known password from an authorized document with{" "}
              <Link to="/unlock-pdf" className={link}>Unlock PDF</Link>, and place drawn or uploaded visual signatures with{" "}
              <Link to="/sign-pdf" className={link}>Sign PDF</Link>.
            </li>
          </ul>
          <p>
            Because automated processing has real technical boundaries, each tool states its limitations clearly: complex multi-column layouts can shift when converting between PDF and Office formats, signatures placed in Sign PDF are visual images rather than cryptographic X.509 certificates, and PDF/A conversion checks archive markers and output intents rather than issuing formal third-party ISO certification.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-ink">How we handle files</h2>
          <p>
            When you submit a task, your browser streams the upload through the web application to our Python processing service on the server. Each upload is checked from its binary file signature (not just its filename extension), validated against published size and page limits (standard caps of 25 MB per file, 100 MB per task, up to 20 files on multi-file tools, and 150 pages per PDF where applicable), and processed inside an isolated temporary job directory.
          </p>
          <p>
            Once processing succeeds, primary uploaded inputs, secondary overlay images (such as logos or signatures uploaded in Watermark PDF, Sign PDF, or Edit PDF), intermediate page parts, and per-job temporary folders are removed right away, while the finished output file stays available so you can download it for up to about 1 hour before our periodic cleanup loop deletes the job folder.
          </p>
          <p>
            If an upload fails validation, encounters a processing error, or is cancelled mid-task, the temporary job directory is discarded once the worker process stops, and incomplete leftover folders are swept automatically on service startup. Production storage runs on a persistent Docker volume so valid, unexpired downloads remain reachable across a routine container restart until their 1-hour expiration window elapses. BestConvert does not maintain user accounts or a permanent document library.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-ink">Our commitment</h2>
          <ul className="list-disc space-y-2 pl-5">
            <li>
              <strong className="font-semibold text-ink">Usability:</strong> Straightforward browser workflows that work across phones, tablets, and desktops without forced sign-ups or watermarks.
            </li>
            <li>
              <strong className="font-semibold text-ink">Transparency &amp; accurate descriptions:</strong> Clear documentation of supported formats, actual limits, and realistic conversion expectations before you upload—alongside practical tutorials on our{" "}
              <Link to="/blog" className={link}>PDF Blog</Link>.
            </li>
            <li>
              <strong className="font-semibold text-ink">Privacy-conscious processing:</strong> Isolated temporary job folders, automatic expiration cleanup, and in-memory password handling for Protect PDF and Unlock PDF without logging document contents or passwords.
            </li>
            <li>
              <strong className="font-semibold text-ink">Continuous improvement:</strong> Ongoing updates to conversion accuracy, validation safety, and user guides based on real visitor feedback.
            </li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-ink">Parent studio — FutureSolutionAI</h2>
          <p>
            BestConvert is built and maintained by{" "}
            <a
              href="https://futuresolutionai.com/"
              target="_blank"
              rel="noopener noreferrer"
              className={link}
            >
              FutureSolutionAI — Custom Software, Web App &amp; AI Studio
            </a>
            , founded by Md. Sazidul Islam in Dhaka, Bangladesh. Alongside free public utilities like BestConvert, FutureSolutionAI designs and engineers modern web applications, cloud backends, and AI-assisted document workflows.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-ink">Contact &amp; policies</h2>
          <p>
            Have a question about a tool, spotted a conversion bug, or want to share feedback? Reach us directly through our{" "}
            <Link to="/contact" className={link}>Contact page</Link>, where submissions are validated and recorded with a reference ID for review by our team. For file rules and common troubleshooting steps, see{" "}
            <Link to="/help" className={link}>Help &amp; FAQ</Link>, and review our{" "}
            <Link to="/privacy" className={link}>Privacy Policy</Link> and{" "}
            <Link to="/terms" className={link}>Terms of Service</Link>.
          </p>
        </section>
      </div>

      <div className="mt-12">
        <EcosystemTools />
      </div>
    </article>
  );
}
