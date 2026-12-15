import { availableTools } from "@/lib/tools";

export type AdSlotId = "header" | "home" | "content" | "tool" | "footer";

export const DEFAULT_ADSENSE_CLIENT = "ca-pub-5871594289590523";

const STATIC_AD_PATHS = [
  "/",
  "/tools",
  "/convert-pdf",
  "/help",
  "/about",
  "/contact",
  "/privacy",
  "/terms",
  "/blog",
  "/bestconvert-vs-smallpdf",
  "/bestconvert-vs-ilovepdf",
  "/bestconvert-vs-sejda",
  "/pdf-statistics",
] as const;

const INDEXABLE_BLOG_SLUGS = [
  "best-smallpdf-alternative-free",
  "how-to-convert-pdf-to-jpg-online-free-high-quality",
  "how-to-compress-pdf-online-free-without-losing-quality",
  "how-to-merge-pdf-online-free-without-watermark",
  "best-free-pdf-converter-online-no-account",
  "compress-pdf-under-100kb-200kb",
  "convert-pdf-tables-to-excel-cleanly",
  "pdf-vs-pdfa-long-term-archiving-guide",
  "prepare-jpg-images-before-merging-pdf",
  "convert-word-to-pdf-without-formatting-issues",
  "how-to-split-pdf-extract-pages-securely",
  "how-to-merge-pdf-online-free",
  "how-to-compress-pdf-online-free",
  "how-to-convert-pdf-to-jpg-online-free",
  "how-to-convert-jpg-to-pdf-online-free",
] as const;

export const AD_ELIGIBLE_PATHS: ReadonlySet<string> = new Set([
  ...STATIC_AD_PATHS,
  ...availableTools().map((tool) => `/${tool.slug}`),
  ...INDEXABLE_BLOG_SLUGS.map((slug) => `/blog/${slug}`),
]);

const slotEnv: Record<AdSlotId, string | undefined> = {
  header: process.env.NEXT_PUBLIC_ADSENSE_SLOT_HEADER,
  home: process.env.NEXT_PUBLIC_ADSENSE_SLOT_HOME,
  content: process.env.NEXT_PUBLIC_ADSENSE_SLOT_CONTENT,
  tool: process.env.NEXT_PUBLIC_ADSENSE_SLOT_TOOL,
  footer: process.env.NEXT_PUBLIC_ADSENSE_SLOT_FOOTER,
};

export function adsenseClient(): string {
  return (process.env.NEXT_PUBLIC_ADSENSE_CLIENT ?? "").trim() || DEFAULT_ADSENSE_CLIENT;
}

export function adsenseSlotId(slot: AdSlotId): string {
  return (slotEnv[slot] ?? "").trim();
}

export function isAdEligiblePath(pathname: string | null | undefined): boolean {
  if (!pathname) return false;
  const clean = pathname.split("?")[0]?.split("#")[0] || "/";
  const normalized = clean.length > 1 && clean.endsWith("/") ? clean.slice(0, -1) : clean;
  return AD_ELIGIBLE_PATHS.has(normalized);
}
