import type { MetadataRoute } from "next";
import { getBlogBySlug } from "@/lib/blogs";
import { siteOrigin } from "@/lib/metadata";
import { publicPaths } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  const origin = siteOrigin();
  return publicPaths().map((path) => {
    const blog = path.startsWith("/blog/") ? getBlogBySlug(path.slice("/blog/".length)) : undefined;
    return {
      url: `${origin}${path}`,
      ...(blog ? { lastModified: blog.publishedAt } : {}),
      changeFrequency: "weekly",
    };
  });
}
