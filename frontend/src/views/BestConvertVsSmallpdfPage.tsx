import { AdSlot } from "@/components/ads/AdSlot";
import { Link } from "@/components/ui/Link";
import { vsSmallpdfFaqs } from "@/lib/vs-smallpdf-faq";
import { container, focusRing } from "@/lib/utils";

const link = `font-semibold text-primary underline-offset-2 hover:underline ${focusRing} rounded-sm`;

const comparisonRows = [
  {
    feature: "Price",
    bestconvert: "Free — all 22 tools",
    smallpdf: "Free limited; Pro paid",
  },
  {
    feature: "Account",
    bestconvert: "Not required",
    smallpdf: "Not required for basic use; Pro prompted",
  },
  {
    feature: "Daily limit",
    bestconvert: "No daily counter; 25MB / 150 pages",
    smallpdf: "2 tasks/day free",
  },
  {
    feature: "Tools",
    bestconvert:
      "All 22 tools: Merge, Split, Compress, Rotate, PDF to JPG, JPG to PDF, PDF to Word, Word to PDF, PDF to Excel, Excel to PDF, PDF to PowerPoint, PowerPoint to PDF, HTML to PDF, PDF to PDF/A, Edit, Watermark, Page Numbers, Repair, OCR, Protect, Unlock, Sign",
    smallpdf: "Merge, compress, convert, edit, and sign; some Pro-only",
  },
  {
    feature: "Watermark",
    bestconvert: "None",
    smallpdf: "Check free terms",
  },
  {
    feature: "Privacy",
    bestconvert: "Deleted after task",
    smallpdf: "Deleted per policy",
  },
];

export function BestConvertVsSmallpdfPage() {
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
            BestConvert vs Smallpdf
          </li>
        </ol>
      </nav>

      <header className="mt-6">
        <p className="text-sm font-semibold text-primary">Comparison</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
          BestConvert vs Smallpdf
        </h1>
        <p className="mt-4 text-base leading-7 text-muted">
          BestConvert is a free online PDF converter with 22 tools and no account required, 25MB/150 page limit, files deleted after task. Smallpdf free plan allows 2 document tasks per day; heavier use needs paid Pro.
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
                  Smallpdf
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
                  <td className="px-4 py-3 leading-6 text-muted">{row.smallpdf}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-muted">
          Note: Smallpdf limits checked December 2026. Pricing, plan quotas, and feature availability may change on third-party services.
        </p>
      </section>

      <section className="mt-10 space-y-3 text-sm leading-6 text-muted">
        <h2 className="text-xl font-semibold text-ink">When to choose BestConvert</h2>
        <ul className="list-disc space-y-2 pl-5">
          <li>
            You want to run more than two tasks in a day without hitting a daily task wall or upgrading to a paid tier—whether you need to{" "}
            <Link to="/merge-pdf" className={link}>Merge PDF</Link>,{" "}
            <Link to="/compress-pdf" className={link}>Compress PDF</Link>, convert{" "}
            <Link to="/pdf-to-jpg" className={link}>PDF to JPG</Link>, or turn photos into a document with{" "}
            <Link to="/jpg-to-pdf" className={link}>JPG to PDF</Link>.
          </li>
          <li>
            You prefer a fast browser workflow with no account creation, no sign-up prompts, and no added watermarks across all 22 tools.
          </li>
          <li>
            Your files fit within standard limits (25MB per file and up to 150 pages per PDF) and you want temporary server processing where files are deleted automatically after your task.
          </li>
        </ul>
      </section>

      <section className="mt-10 space-y-3 text-sm leading-6 text-muted">
        <h2 className="text-xl font-semibold text-ink">When Smallpdf may suit you</h2>
        <ul className="list-disc space-y-2 pl-5">
          <li>
            You already pay for a Smallpdf Pro team subscription and rely on cloud storage integrations, mobile/desktop apps, or multi-seat billing.
          </li>
          <li>
            You only process one or two PDFs a day and prefer Smallpdf&apos;s interface or Pro-specific desktop workflows.
          </li>
          <li>
            You regularly work with oversized documents above 25MB or 150 pages that require a paid plan with higher quotas.
          </li>
        </ul>
      </section>

      <section className="mt-10 rounded-2xl border border-line bg-white p-5 text-sm leading-6 text-muted">
        <h2 className="text-base font-semibold text-ink">Try BestConvert&apos;s most used free tools</h2>
        <p className="mt-2">
          Start from the <Link to="/" className={link}>BestConvert homepage</Link> to browse all 22 utilities, or jump directly to{" "}
          <Link to="/merge-pdf" className={link}>Merge PDF</Link>,{" "}
          <Link to="/compress-pdf" className={link}>Compress PDF</Link>,{" "}
          <Link to="/pdf-to-jpg" className={link}>PDF to JPG</Link>, or{" "}
          <Link to="/jpg-to-pdf" className={link}>JPG to PDF</Link>.
        </p>
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-semibold text-ink">Frequently Asked Questions</h2>
        <div className="mt-4 space-y-4">
          {vsSmallpdfFaqs.map((faq) => (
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
