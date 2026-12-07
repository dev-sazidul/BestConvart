"use client";

import type { ReactNode } from "react";
import { Link } from "@/components/ui/Link";
import { AdSlot } from "@/components/ads/AdSlot";
import { useLimits } from "@/components/limits/LimitsProvider";
import { ToolIcon } from "@/components/tools/ToolIcon";
import { ToolWorkspace } from "@/components/upload/ToolWorkspace";
import type { Limits } from "@/lib/api";
import { getToolCopy } from "@/lib/tool-content";
import { availableTools, getTool, tools, type ToolDefinition } from "@/lib/tools";
import { container, focusRing } from "@/lib/utils";

export function formatToolLimits(tool: ToolDefinition, limits: Limits): string {
  const maxFiles = Math.min(tool.maxFiles, limits.max_files);
  if (tool.slug === "merge-pdf") {
    return `Combine 2 to ${maxFiles} PDF files per task — up to ${limits.max_file_size_mb} MB and ${limits.max_pages} pages per input file, and up to ${limits.max_total_size_mb} MB in total.`;
  }
  if (tool.slug === "compress-pdf") {
    return `Compress 1 to ${maxFiles} PDF files per task — up to ${limits.max_file_size_mb} MB and ${limits.max_pages} pages per file, and up to ${limits.max_total_size_mb} MB in total.`;
  }
  if (tool.slug === "rotate-pdf") {
    return `Rotate 1 to ${maxFiles} PDF files per task — up to ${limits.max_file_size_mb} MB and ${limits.max_pages} pages per file, and up to ${limits.max_total_size_mb} MB in total.`;
  }
  if (tool.slug === "jpg-to-pdf") {
    const jpgCap = Math.min(tool.maxFiles, limits.max_files, limits.max_pages);
    return `Combine 1 to ${jpgCap} JPG or JPEG images per task — up to ${limits.max_file_size_mb} MB per image and up to ${limits.max_total_size_mb} MB in total.`;
  }
  if (tool.slug === "split-pdf") {
    return `1 PDF per task — up to ${limits.max_file_size_mb} MB and ${limits.max_pages} pages (up to ${limits.max_pages} extracted pages in total).`;
  }
  if (tool.slug === "word-to-pdf" || tool.slug === "excel-to-pdf" || tool.slug === "powerpoint-to-pdf") {
    return `1 ${tool.acceptLabel} file per task — up to ${limits.max_file_size_mb} MB.`;
  }
  if (tool.slug === "html-to-pdf") {
    const remoteMb = limits.max_html_url_response_mb ?? 10;
    return `1 HTML file up to ${limits.max_file_size_mb} MB, or a public web page (up to ${remoteMb} MB per response).`;
  }
  if (tool.slug === "edit-pdf") {
    const maxOverlay = Math.max(0, limits.max_files - 1);
    return `1 PDF (up to ${limits.max_file_size_mb} MB and ${limits.max_pages} pages) plus up to ${maxOverlay} PNG/JPG images (${limits.max_file_size_mb} MB each, ${limits.max_total_size_mb} MB total).`;
  }
  if (tool.slug === "watermark-pdf") {
    return `1 PDF (up to ${limits.max_file_size_mb} MB and ${limits.max_pages} pages) plus optional PNG/JPG watermark image (up to ${limits.max_file_size_mb} MB, ${limits.max_total_size_mb} MB total).`;
  }
  if (tool.slug === "sign-pdf") {
    return `1 PDF (up to ${limits.max_file_size_mb} MB and ${limits.max_pages} pages) plus 1 PNG/JPG signature image (up to ${limits.max_file_size_mb} MB, ${limits.max_total_size_mb} MB total).`;
  }
  if (tool.slug === "repair-pdf") {
    return `1 damaged PDF per task — up to ${limits.max_file_size_mb} MB (recovered output up to ${limits.max_pages} pages).`;
  }
  if (tool.slug === "unlock-pdf") {
    return `1 password-protected PDF per task — up to ${limits.max_file_size_mb} MB and up to ${limits.max_pages} pages.`;
  }
  return `1 PDF per task — up to ${limits.max_file_size_mb} MB and up to ${limits.max_pages} pages.`;
}

const inlineLink = `font-semibold text-primary underline-offset-2 hover:underline ${focusRing} rounded-sm`;

function renderInlineLinks(text: string): ReactNode {
  const regex = /\[([^\]]+)\]\(([^)]+)\)/g;
  const parts: ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    const label = match[1];
    const url = match[2];
    parts.push(
      <Link key={`${match.index}-${url}`} to={url} className={inlineLink}>
        {label}
      </Link>,
    );
    lastIndex = regex.lastIndex;
  }

  if (parts.length === 0) return text;
  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }
  return parts;
}

export function ToolPage({ slug }: { slug: string }) {
  const tool = getTool(slug);
  const limits = useLimits();

  if (!tool) return null;
  const copy = getToolCopy(tool.slug);

  return (
    <div className={`${container} py-10 sm:py-14`}>
      <div className="mx-auto max-w-3xl">
        <nav className="text-sm text-muted" aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-x-2">
            <li><Link to="/" className={`hover:text-primary ${focusRing} rounded-sm`}>Home</Link></li>
            <li aria-hidden="true">/</li>
            <li><Link to="/tools" className={`hover:text-primary ${focusRing} rounded-sm`}>All tools</Link></li>
            <li aria-hidden="true">/</li>
            <li className="text-ink" aria-current="page">{tool.name}</li>
          </ol>
        </nav>
        <div className="mt-6 flex items-start gap-4">
          <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary-soft text-primary">
            <ToolIcon name={tool.icon} />
          </span>
          <div>
            <h1 className="break-words text-3xl font-semibold tracking-tight text-ink sm:text-4xl">{copy?.heading ?? tool.name}</h1>
            <p className="mt-2 text-base leading-7 text-muted">{tool.summary}</p>
            {tool.status === "available" && (
              <p className="mt-2 text-sm text-muted">
                {formatToolLimits(tool, limits)}
              </p>
            )}
          </div>
        </div>
        <div className="mt-8">
          {tool.status === "available" ? <ToolWorkspace key={tool.slug} tool={tool} /> : <ComingSoon slug={tool.slug} />}
        </div>
        <ImageToolTip slug={tool.slug} />
        {tool.status === "available" && <ToolGuide slug={tool.slug} />}
        <AdSlot slot="tool" format="rectangle" className="mt-10" />
      </div>
    </div>
  );
}

function ToolGuide({ slug }: { slug: string }) {
  const copy = getToolCopy(slug);
  if (!copy) return null;
  const related = copy.related
    .map((item) => getTool(item))
    .filter((item): item is ToolDefinition => Boolean(item && item.status === "available"));
  return (
    <div className="mt-10 space-y-8 border-t border-line pt-8">
      <section>
        <h2 className="text-xl font-semibold text-ink">{copy.howItWorksHeading ?? "How this tool works"}</h2>
        <p className="mt-3 text-sm leading-6 text-muted">{renderInlineLinks(copy.intro)}</p>
        {copy.extraIntro?.map((paragraph) => (
          <p key={paragraph} className="mt-3 text-sm leading-6 text-muted">
            {renderInlineLinks(paragraph)}
          </p>
        ))}
      </section>
      <section>
        <h2 className="text-xl font-semibold text-ink">{copy.stepsHeading ?? "How to use it"}</h2>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-6 text-muted">
          {copy.steps.map((step) => (
            <li key={step}>{renderInlineLinks(step)}</li>
          ))}
        </ol>
        {copy.guideLink && (
          <div className="mt-4">
            <Link
              to={copy.guideLink.to}
              className={`inline-flex items-center gap-1.5 rounded-xl border border-line bg-white px-3.5 py-2 text-sm font-semibold text-primary hover:border-primary/40 ${focusRing}`}
            >
              {copy.guideLink.label}
              <span aria-hidden="true">&rarr;</span>
            </Link>
          </div>
        )}
      </section>
      {copy.useCases && copy.useCases.length > 0 && (
        <section>
          <h2 className="text-xl font-semibold text-ink">{copy.useCasesHeading ?? "When to use this tool"}</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-muted">
            {copy.useCases.map((item) => (
              <li key={item}>{renderInlineLinks(item)}</li>
            ))}
          </ul>
        </section>
      )}
      {copy.tips && copy.tips.length > 0 && (
        <section>
          <h2 className="text-xl font-semibold text-ink">{copy.tipsHeading ?? "Practical tips"}</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-muted">
            {copy.tips.map((tip) => (
              <li key={tip}>{renderInlineLinks(tip)}</li>
            ))}
          </ul>
        </section>
      )}
      <section>
        <h2 className="text-xl font-semibold text-ink">{copy.limitsHeading ?? "What to expect"}</h2>
        <p className="mt-3 text-sm leading-6 text-muted">{renderInlineLinks(copy.limits)}</p>
        {copy.detailsParagraphs?.map((paragraph) => (
          <p key={paragraph} className="mt-3 text-sm leading-6 text-muted">
            {renderInlineLinks(paragraph)}
          </p>
        ))}
        {copy.detailsBullets && copy.detailsBullets.length > 0 && (
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-muted">
            {copy.detailsBullets.map((bullet) => (
              <li key={bullet}>{renderInlineLinks(bullet)}</li>
            ))}
          </ul>
        )}
      </section>
      <section>
        <h2 className="text-xl font-semibold text-ink">{copy.faqsHeading ?? "Questions"}</h2>
        <div className="mt-4 space-y-5">
          {copy.faqs.map((faq) => (
            <div key={faq.question}>
              <h3 className="text-sm font-semibold text-ink">{faq.question}</h3>
              <p className="mt-1 text-sm leading-6 text-muted">{renderInlineLinks(faq.answer)}</p>
            </div>
          ))}
        </div>
      </section>
      {related.length > 0 && (
        <section>
          <h2 className="text-xl font-semibold text-ink">Related tools</h2>
          <ul className="mt-4 grid gap-2 sm:grid-cols-3">
            {related.map((item) => (
              <li key={item.slug}>
                <Link to={`/${item.slug}`} className={`block rounded-xl border border-line px-3 py-3 text-sm font-semibold hover:border-primary/40 ${focusRing}`}>
                  {item.name}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

function ComingSoon({ slug }: { slug: string }) {
  const tool = tools.find((item) => item.slug === slug);
  const alternatives = availableTools().slice(0, 3);
  return (
    <section className="rounded-3xl border border-line bg-white p-6 shadow-card sm:p-8">
      <p className="inline-flex rounded-full bg-soon-soft px-2.5 py-1 text-xs font-semibold text-soon">Coming soon</p>
      <h2 className="mt-4 text-2xl font-semibold text-ink">{tool?.name} isn't available yet</h2>
      <p className="mt-2 max-w-xl text-sm leading-6 text-muted">
        This tool is on the roadmap and does not process files. Use one of the working tools below, or check back after it ships.
      </p>
      <ul className="mt-6 grid gap-2 sm:grid-cols-3">
        {alternatives.map((item) => (
          <li key={item.slug}>
            <Link to={`/${item.slug}`} className={`block rounded-xl border border-line px-3 py-3 text-sm font-semibold hover:border-primary/40 ${focusRing}`}>
              {item.name}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

function ImageToolTip({ slug }: { slug: string }) {
  if (!["jpg-to-pdf", "pdf-to-jpg", "compress-pdf"].includes(slug)) return null;

  return (
    <div className="mt-8 rounded-2xl border border-primary/20 bg-gradient-to-r from-primary-soft/60 to-primary-soft/20 p-4 sm:p-5 text-sm leading-6">
      <div className="flex items-start gap-3">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-primary text-white text-base">
          💡
        </span>
        <div>
          <h3 className="font-semibold text-ink">Need to resize, crop, or convert images?</h3>
          <p className="mt-1 text-muted">
            {slug === "jpg-to-pdf" && (
              <>
                Only JPG and JPEG files can be added directly. If you have PNG, WebP, or HEIC images, or need to crop borders and adjust resolutions before converting to PDF, use our free sister tool{" "}
              </>
            )}
            {slug === "pdf-to-jpg" && (
              <>
                After extracting your pages as JPGs, you can crop, resize dimensions, or convert them into PNG or WebP using our free sister tool{" "}
              </>
            )}
            {slug === "compress-pdf" && (
              <>
                If your PDF is large because of high-resolution photos or scanned certificates, you can resize and compress individual images first using our free sister tool{" "}
              </>
            )}
            <a
              href="https://imagecustomize.site"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-primary underline underline-offset-2 hover:text-primary-dark"
            >
              ImageCustomize (imagecustomize.site)
            </a>
            {" "}— free online image resizer, compressor, and format converter with zero watermarks or limits.
          </p>
        </div>
      </div>
    </div>
  );
}
