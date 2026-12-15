import { AdSlot } from "@/components/ads/AdSlot";
import { Link } from "@/components/ui/Link";
import { pdfStatisticsFaqs } from "@/lib/pdf-statistics-faq";
import { container, focusRing } from "@/lib/utils";

const link = `font-semibold text-primary underline-offset-2 hover:underline ${focusRing} rounded-sm`;

const summaryStats = [
  {
    metric: "Estimated global PDF documents",
    figure: "3+ trillion",
    sourceLabel: "Adobe Blog (2023)",
    sourceUrl:
      "https://blog.adobe.com/en/publish/2023/06/15/celebrating-30-years-of-digital-transformation-with-adobe-acrobat",
  },
  {
    metric: "PDFs opened annually in Adobe Acrobat products",
    figure: "400+ billion / year",
    sourceLabel: "Adobe Blog (2023)",
    sourceUrl:
      "https://blog.adobe.com/en/publish/2023/06/15/celebrating-30-years-of-digital-transformation-with-adobe-acrobat",
  },
  {
    metric: "Electronic & digital signature transactions (Adobe)",
    figure: "8+ billion / year",
    sourceLabel: "Adobe Blog (2023)",
    sourceUrl:
      "https://blog.adobe.com/en/publish/2023/06/15/celebrating-30-years-of-digital-transformation-with-adobe-acrobat",
  },
  {
    metric: "Mobile scanning adoption (Adobe Scan, iOS & Android)",
    figure: "150M+ downloads, 2.5B+ documents created",
    sourceLabel: "Adobe Blog (2023)",
    sourceUrl:
      "https://blog.adobe.com/en/publish/2023/06/15/celebrating-30-years-of-digital-transformation-with-adobe-acrobat",
  },
  {
    metric: "Global website traffic from mobile devices",
    figure: "58.5% in 2025 (61.0% peak in 2024)",
    sourceLabel: "Statista / StatCounter (2025)",
    sourceUrl:
      "https://www.statista.com/chart/35951/share-of-mobile-device-website-traffic-worldwide-since-2010/",
  },
  {
    metric: "Open ISO PDF standardization",
    figure: "ISO 32000-1 (2008) & ISO 32000-2 / PDF 2.0 (2017)",
    sourceLabel: "PDF Association",
    sourceUrl: "https://pdfa.org/resource/iso-32000-2/",
  },
];

export function PdfStatisticsPage() {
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
            PDF Statistics 2026
          </li>
        </ol>
      </nav>

      <header className="mt-6">
        <p className="text-sm font-semibold text-primary">Industry Data &amp; Sources</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
          PDF Statistics 2026 — How People Use PDF Files
        </h1>
        <p className="mt-4 text-base leading-7 text-muted">
          PDF is one of the most used document formats worldwide for forms, contracts, ebooks and office documents, viewed on desktop and mobile.
        </p>
      </header>

      <AdSlot slot="content" className="mt-8" />

      <section className="mt-10">
        <h2 className="text-xl font-semibold text-ink">Key verified PDF statistics at a glance</h2>
        <div className="mt-4 overflow-x-auto rounded-2xl border border-line bg-white">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-line bg-surface/60">
                <th scope="col" className="px-4 py-3 font-semibold text-ink">
                  Metric
                </th>
                <th scope="col" className="px-4 py-3 font-semibold text-primary">
                  Published Figure
                </th>
                <th scope="col" className="px-4 py-3 font-semibold text-ink">
                  Source &amp; Year
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {summaryStats.map((item) => (
                <tr key={item.metric} className="align-top">
                  <th scope="row" className="px-4 py-3 font-semibold text-ink">
                    {item.metric}
                  </th>
                  <td className="px-4 py-3 leading-6 text-muted">{item.figure}</td>
                  <td className="whitespace-nowrap px-4 py-3 leading-6">
                    <a
                      href={item.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={link}
                    >
                      {item.sourceLabel}
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-muted">
          Every figure on this page is cited directly from public primary-source reports with its original publication year.
        </p>
      </section>

      <section className="mt-10 space-y-3 text-sm leading-6 text-muted">
        <h2 className="text-xl font-semibold text-ink">PDF usage worldwide</h2>
        <p>
          More than three decades after its introduction, PDF remains the global standard for preserving fixed layouts across operating systems and printers. In its{" "}
          <a
            href="https://blog.adobe.com/en/publish/2023/06/15/celebrating-30-years-of-digital-transformation-with-adobe-acrobat"
            target="_blank"
            rel="noopener noreferrer"
            className={link}
          >
            30-year Acrobat milestone post (2023)
          </a>
          , Adobe conservatively estimated that <strong className="font-semibold text-ink">more than 3 trillion PDF documents</strong> exist worldwide, with customers opening <strong className="font-semibold text-ink">over 400 billion PDFs</strong> annually in Adobe Acrobat products alone—plus <strong className="font-semibold text-ink">over 100 million installs</strong> and billions of PDFs opened via Acrobat&apos;s Google Chrome extension.
        </p>
        <p>
          That scale rests on open international standardization. As documented by the{" "}
          <a
            href="https://pdfa.org/resource/iso-32000-2/"
            target="_blank"
            rel="noopener noreferrer"
            className={link}
          >
            PDF Association (ISO 32000-2)
          </a>{" "}
          and{" "}
          <a
            href="https://pdfa.org/pdf-in-2016-broader-deeper-richer/"
            target="_blank"
            rel="noopener noreferrer"
            className={link}
          >
            PDF Association industry overview (2016)
          </a>
          , PDF transitioned to an open ISO specification under <strong className="font-semibold text-ink">ISO 32000-1 in 2008</strong> (PDF 1.7) and <strong className="font-semibold text-ink">ISO 32000-2 in 2017</strong> (PDF 2.0), enabling interoperable viewing, archiving, and browser-based processing across governments, universities, and businesses.
        </p>
      </section>

      <section className="mt-10 space-y-3 text-sm leading-6 text-muted">
        <h2 className="text-xl font-semibold text-ink">Mobile PDF viewing and capture</h2>
        <p>
          Document workflows have shifted heavily toward smartphones and mobile browsers. According to{" "}
          <a
            href="https://www.statista.com/chart/35951/share-of-mobile-device-website-traffic-worldwide-since-2010/"
            target="_blank"
            rel="noopener noreferrer"
            className={link}
          >
            Statista&apos;s StatCounter global traffic chart (2025)
          </a>
          , mobile devices rose from <strong className="font-semibold text-ink">3% of worldwide website visits in 2010</strong> to <strong className="font-semibold text-ink">50% in 2017</strong>, reaching a <strong className="font-semibold text-ink">61.0% peak in 2024</strong> and <strong className="font-semibold text-ink">58.5% in 2025</strong>.
        </p>
        <p>
          Mobile capture has grown in parallel: in{" "}
          <a
            href="https://blog.adobe.com/en/publish/2023/06/15/celebrating-30-years-of-digital-transformation-with-adobe-acrobat"
            target="_blank"
            rel="noopener noreferrer"
            className={link}
          >
            Adobe&apos;s 2023 report
          </a>
          , Adobe Scan passed <strong className="font-semibold text-ink">150 million downloads</strong> across iOS and Android with <strong className="font-semibold text-ink">2.5 billion documents created</strong>. Because phone scans often produce multi-megabyte image files, browser-based tools that work smoothly on mobile without app installs—like compressing scans or combining camera photos into PDFs—are essential for everyday submissions.
        </p>
      </section>

      <section className="mt-10 space-y-3 text-sm leading-6 text-muted">
        <h2 className="text-xl font-semibold text-ink">E-signature adoption and paperless workflows</h2>
        <p>
          Digital signing has become one of the fastest-moving parts of the PDF ecosystem. In its{" "}
          <a
            href="https://blog.adobe.com/en/publish/2023/06/15/celebrating-30-years-of-digital-transformation-with-adobe-acrobat"
            target="_blank"
            rel="noopener noreferrer"
            className={link}
          >
            2023 Acrobat milestone report
          </a>
          , Adobe disclosed processing <strong className="font-semibold text-ink">over 8 billion electronic and digital signature transactions</strong> in a single year, and reported that creating, signing, sharing, and storing documents digitally delivered <strong className="font-semibold text-ink">90% cost savings</strong> and a <strong className="font-semibold text-ink">95% reduction in environmental impact</strong> compared with paper-based processes.
        </p>
        <p>
          For everyday forms and agreements where you only need a clean visual signature drawn or uploaded onto a PDF page without creating an account, you can use BestConvert&apos;s free{" "}
          <Link to="/sign-pdf" className={link}>Sign PDF</Link> tool directly in your browser.
        </p>
      </section>

      <section className="mt-10 space-y-3 text-sm leading-6 text-muted">
        <h2 className="text-xl font-semibold text-ink">Common PDF tasks: merge, compress, convert, and sign</h2>
        <p>
          Across both desktop and mobile browsers, most practical PDF work falls into four repeatable workflows:
        </p>
        <ul className="list-disc space-y-2 pl-5">
          <li>
            <strong className="font-semibold text-ink">Merging multiple documents:</strong> Job applicants, students, and finance teams regularly combine separate resumes, transcripts, or invoices into one single file using{" "}
            <Link to="/merge-pdf" className={link}>Merge PDF</Link>.
          </li>
          <li>
            <strong className="font-semibold text-ink">Compressing oversized scans:</strong> Smartphone scans and image-heavy decks frequently exceed email or application portal size caps, making{" "}
            <Link to="/compress-pdf" className={link}>Compress PDF</Link> one of the most frequent pre-upload steps.
          </li>
          <li>
            <strong className="font-semibold text-ink">Converting between PDF, Office, and images:</strong> Moving smoothly between editable Word, Excel, PowerPoint, JPG, HTML, and archival PDF/A files keeps teams productive without desktop suites.
          </li>
          <li>
            <strong className="font-semibold text-ink">Signing and preparing forms:</strong> Placing a visual signature with{" "}
            <Link to="/sign-pdf" className={link}>Sign PDF</Link> removes the need to print, sign by hand, and re-scan routine paperwork.
          </li>
        </ul>
      </section>

      <section className="mt-10 rounded-2xl border border-line bg-white p-5 text-sm leading-6 text-muted">
        <h2 className="text-base font-semibold text-ink">Free PDF tools with no account required</h2>
        <p className="mt-2">
          Browse all 22 free browser tools on the <Link to="/" className={link}>BestConvert homepage</Link>—including{" "}
          <Link to="/merge-pdf" className={link}>Merge PDF</Link>,{" "}
          <Link to="/compress-pdf" className={link}>Compress PDF</Link>, and{" "}
          <Link to="/sign-pdf" className={link}>Sign PDF</Link>—or see how BestConvert stacks up against paid-tier limits in our{" "}
          <Link to="/bestconvert-vs-smallpdf" className={link}>BestConvert vs Smallpdf comparison</Link>.
        </p>
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-semibold text-ink">Frequently Asked Questions</h2>
        <div className="mt-4 space-y-4">
          {pdfStatisticsFaqs.map((faq) => (
            <div key={faq.question} className="rounded-2xl border border-line bg-white p-5">
              <h3 className="text-base font-semibold text-ink">{faq.question}</h3>
              <p className="mt-2 text-sm leading-6 text-muted">{faq.answer}</p>
            </div>
          ))}
        </div>
      </section>
    </article>
  );
}
