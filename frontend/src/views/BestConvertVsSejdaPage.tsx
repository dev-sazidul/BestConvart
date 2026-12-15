import { AdSlot } from "@/components/ads/AdSlot";
import { Link } from "@/components/ui/Link";
import { vsSejdaFaqs } from "@/lib/vs-sejda-faq";
import { container, focusRing } from "@/lib/utils";

const link = `font-semibold text-primary underline-offset-2 hover:underline ${focusRing} rounded-sm`;

const comparisonRows = [
  {
    feature: "Price",
    bestconvert: "Free — all 22 tools",
    sejda: "Free limited; Pro paid",
  },
  {
    feature: "Account",
    bestconvert: "Not required",
    sejda: "Not required for basic use; Pro prompted",
  },
  {
    feature: "Limits",
    bestconvert: "25MB / 150 pages, no daily counter",
    sejda: "Free hourly task, file, and page limits",
  },
  {
    feature: "Tools",
    bestconvert:
      "All 22 tools: Merge, Split, Compress, Rotate, PDF to JPG, JPG to PDF, PDF to Word, Word to PDF, PDF to Excel, Excel to PDF, PDF to PowerPoint, PowerPoint to PDF, HTML to PDF, PDF to PDF/A, Edit, Watermark, Page Numbers, Repair, OCR, Protect, Unlock, Sign",
    sejda: "Merge, split, compress, convert, edit, sign, and OCR; some Pro",
  },
  {
    feature: "Watermark",
    bestconvert: "None",
    sejda: "Check free terms",
  },
  {
    feature: "Privacy",
    bestconvert: "Deleted after task",
    sejda: "Deleted per policy",
  },
];

export function BestConvertVsSejdaPage() {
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
            BestConvert vs Sejda
          </li>
        </ol>
      </nav>

      <header className="mt-6">
        <p className="text-sm font-semibold text-primary">Comparison</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
          BestConvert vs Sejda
        </h1>
        <p className="mt-4 text-base leading-7 text-muted">
          BestConvert is a free online PDF converter with 22 tools and no account required, 25MB/150 page limit, files deleted after task. Sejda free plan allows limited tasks per hour with file/page limits; heavier use needs paid Pro.
        </p>
      </header>

      <AdSlot slot="content" className="mt-8" />

      <section className="mt-10">
        <h2 className="text-xl font-semibold text-ink">Side-by-side comparison</h2>
        <div className="mt-4 overflow-x-auto rounded-2xl border border-line bg-white">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-line bg-surface/60">
                <th scope="col" className="px-4 py-3 font-semibold text-ink">
                  Feature
                </th>
                <th scope="col" className="px-4 py-3 font-semibold text-primary">
                  BestConvert
                </th>
                <th scope="col" className="px-4 py-3 font-semibold text-ink">
                  Sejda
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {comparisonRows.map((row) => (
                <tr key={row.feature} className="align-top">
                  <th scope="row" className="whitespace-nowrap px-4 py-3 font-semibold text-ink">
                    {row.feature}
                  </th>
                  <td className="px-4 py-3 leading-6 text-muted">{row.bestconvert}</td>
                  <td className="px-4 py-3 leading-6 text-muted">{row.sejda}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-muted">
          Note: Sejda limits checked December 2026. Pricing, plan quotas, and feature availability may change on third-party services.
        </p>
      </section>

      <section className="mt-10 space-y-3 text-sm leading-6 text-muted">
        <h2 className="text-xl font-semibold text-ink">When to choose BestConvert</h2>
        <ul className="list-disc space-y-2 pl-5">
          <li>
            You want to run back-to-back PDF tasks without waiting out hourly task cooldowns—whether you need to{" "}
            <Link to="/merge-pdf" className={link}>Merge PDF</Link>,{" "}
            <Link to="/compress-pdf" className={link}>Compress PDF</Link>, convert{" "}
            <Link to="/pdf-to-jpg" className={link}>PDF to JPG</Link>, or build a PDF with{" "}
            <Link to="/jpg-to-pdf" className={link}>JPG to PDF</Link>.
          </li>
          <li>
            You want all 22 PDF tools available in your browser for free with no account, no Pro paywalls, and no added watermarks.
          </li>
          <li>
            Your files fit within 25MB and 150 pages per document and you want uploaded files deleted automatically after each task.
          </li>
        </ul>
      </section>

      <section className="mt-10 space-y-3 text-sm leading-6 text-muted">
        <h2 className="text-xl font-semibold text-ink">When Sejda may suit you</h2>
        <ul className="list-disc space-y-2 pl-5">
          <li>
            You already use Sejda Pro or Sejda Desktop for offline local processing and higher paid file or page limits.
          </li>
          <li>
            You only run a couple of tasks per hour and rely on Sejda-specific editing features or paid batch automation.
          </li>
          <li>
            You regularly process very large documents beyond 25MB or 150 pages that require a paid subscription tier.
          </li>
        </ul>
      </section>

      <section className="mt-10 rounded-2xl border border-line bg-white p-5 text-sm leading-6 text-muted">
        <h2 className="text-base font-semibold text-ink">Explore BestConvert tools &amp; comparisons</h2>
        <p className="mt-2">
          Start on the <Link to="/" className={link}>BestConvert homepage</Link> to use all 22 free PDF tools, go directly to{" "}
          <Link to="/merge-pdf" className={link}>Merge PDF</Link>,{" "}
          <Link to="/compress-pdf" className={link}>Compress PDF</Link>,{" "}
          <Link to="/pdf-to-jpg" className={link}>PDF to JPG</Link>, or{" "}
          <Link to="/jpg-to-pdf" className={link}>JPG to PDF</Link>, or see{" "}
          <Link to="/bestconvert-vs-smallpdf" className={link}>BestConvert vs Smallpdf</Link> and{" "}
          <Link to="/bestconvert-vs-ilovepdf" className={link}>BestConvert vs iLovePDF</Link>.
        </p>
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-semibold text-ink">Frequently Asked Questions</h2>
        <div className="mt-4 space-y-4">
          {vsSejdaFaqs.map((faq) => (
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
