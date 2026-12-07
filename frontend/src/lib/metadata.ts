import type { Metadata } from "next";

export type PageMetadataOptions = {
  ogType?: "website" | "article";
  publishedTime?: string;
  modifiedTime?: string;
  authors?: string[];
  imageAlt?: string;
  includeCanonical?: boolean;
  omitRobots?: boolean;
};

export function siteOrigin(): string {
  return (process.env.SITE_URL || "https://bestconvert.site").replace(/\/$/, "");
}

export function ogImageUrl(): string {
  return `${siteOrigin()}/og-image.png`;
}

export function canonicalUrlForPath(path: string): string {
  const clean = (path || "/").split("?")[0]?.split("#")[0] || "/";
  const normalized = clean.startsWith("/") ? clean : `/${clean}`;
  const trimmed = normalized.length > 1 && normalized.endsWith("/") ? normalized.slice(0, -1) : normalized;
  return `${siteOrigin()}${trimmed}`;
}

export function pageMetadata(
  title: string,
  description: string,
  path: string,
  index = true,
  customImagePath?: string,
  options?: PageMetadataOptions,
): Metadata {
  const canonicalUrl = canonicalUrlForPath(path);
  const image = customImagePath ? `${siteOrigin()}${customImagePath}` : ogImageUrl();
  const imageAlt = options?.imageAlt || "BestConvert — Free Online PDF Tools";
  const includeCanonical = options?.includeCanonical ?? index;
  const ogType = options?.ogType ?? "website";

  const openGraphBase = {
    title,
    description,
    url: canonicalUrl,
    siteName: "BestConvert",
    locale: "en_US",
    images: [
      {
        url: image,
        width: 1200,
        height: 630,
        alt: imageAlt,
      },
    ],
  };

  const openGraph: Metadata["openGraph"] =
    ogType === "article"
      ? {
          ...openGraphBase,
          type: "article",
          publishedTime: options?.publishedTime,
          modifiedTime: options?.modifiedTime ?? options?.publishedTime,
          authors: options?.authors,
        }
      : {
          ...openGraphBase,
          type: "website",
        };

  return {
    title,
    description,
    ...(includeCanonical ? { alternates: { canonical: canonicalUrl } } : {}),
    ...(options?.omitRobots ? {} : { robots: { index, follow: true } }),
    openGraph,
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}
