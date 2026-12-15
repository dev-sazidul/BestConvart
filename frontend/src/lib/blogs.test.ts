import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { blogs, getAllBlogs, getBlogBySlug } from "@/lib/blogs";
import { statusForPath, structuredData } from "@/lib/seo";
import { getTool } from "@/lib/tools";

describe("SEO blogs", () => {
  it("has all 15 comprehensive blog posts", () => {
    const all = getAllBlogs();
    expect(all).toHaveLength(15);
    expect(new Set(all.map((b) => b.slug)).size).toBe(15);
  });

  it("ensures every blog post has 700+ words", () => {
    for (const blog of blogs) {
      const allText = [
        blog.title,
        blog.summary,
        ...blog.sections.flatMap((s) => [
          s.heading,
          ...s.paragraphs,
          ...(s.bulletPoints || []),
          ...(s.table ? [...s.table.headers, ...s.table.rows.flat()] : []),
          s.tip || "",
        ]),
        ...blog.faqs.flatMap((f) => [f.question, f.answer]),
      ].join(" ");

      const wordCount = allText.trim().split(/\s+/).length;
      console.log(`Word count for ${blog.slug}: ${wordCount}`);
      expect(wordCount, `Blog "${blog.slug}" must have at least 700 words, got ${wordCount}`).toBeGreaterThanOrEqual(700);
    }
  });

  it("validates all internal links, related tools, figures, and BlogPosting image schema", () => {
    const publicDir = path.resolve(__dirname, "../../public");
    const linkRegex = /\[([^\]]+)\]\(([^)]+)\)/g;

    for (const blog of blogs) {
      for (const toolSlug of blog.relatedTools) {
        expect(getTool(toolSlug)?.status, `Invalid relatedTool ${toolSlug} in ${blog.slug}`).toBe("available");
      }

      if (blog.image) {
        const imgFile = path.join(publicDir, blog.image.replace(/^\//, ""));
        expect(fs.existsSync(imgFile), `Missing blog image ${imgFile}`).toBe(true);
      }

      for (const section of blog.sections) {
        if (section.figure) {
          expect(section.figure.alt.length).toBeGreaterThan(15);
          const figFile = path.join(publicDir, section.figure.src.replace(/^\//, ""));
          expect(fs.existsSync(figFile), `Missing figure file ${figFile}`).toBe(true);
        }

        const texts = [
          ...section.paragraphs,
          ...(section.bulletPoints || []),
          ...(section.table ? section.table.rows.flat() : []),
          section.tip || "",
        ];
        for (const text of texts) {
          for (const match of text.matchAll(linkRegex)) {
            const url = match[2];
            if (url.startsWith("/")) {
              expect(statusForPath(url), `Broken internal link ${url} in ${blog.slug}`).toBe(200);
            }
          }
        }
      }

      const sd = structuredData(
        { title: blog.seoTitle, description: blog.seoDescription, path: `/blog/${blog.slug}` },
        "https://bestconvert.site",
      ) as { "@graph": Record<string, unknown>[] };
      const posting = sd["@graph"].find((node) => node["@type"] === "BlogPosting");
      expect(posting?.image).toBe(`https://bestconvert.site${blog.image || "/og-image.png"}`);
    }
  });

  it("can find blogs by slug", () => {
    expect(getBlogBySlug("compress-pdf-under-100kb-200kb")).toBeDefined();
    expect(getBlogBySlug("non-existent-blog")).toBeUndefined();
  });
});
