import { describe, expect, it } from "vitest";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import { getAllBlogs } from "@/lib/blogs";
import { canonicalUrlForPath, pageMetadata } from "@/lib/metadata";
import { buildHeadTags, publicPaths, statusForPath, structuredData } from "@/lib/seo";
import { getToolCopy } from "@/lib/tool-content";
import { availableTools, getTool } from "@/lib/tools";

describe("page metadata and technical SEO", () => {
  it("includes a title, description, canonical URL, and structured data", () => {
    const head = buildHeadTags(
      {
        title: "Free PDF Converter Online — BestConvert",
        description:
          "Free PDF converter to merge, split, compress, rotate, and convert PDF, Word, Excel, PowerPoint, JPG, and HTML files.",
        path: "/",
      },
      "https://bestconvert.site",
    );
    expect(head).toContain("<title>Free PDF Converter Online — BestConvert</title>");
    expect(head).toContain('rel="canonical" href="https://bestconvert.site/"');
    expect(head).toContain("og:description");
    expect(head).toContain('property="og:image" content="https://bestconvert.site/og-image.png"');
    expect(head).toContain('name="twitter:card" content="summary_large_image"');
    expect(head).toContain('name="twitter:image" content="https://bestconvert.site/og-image.png"');
    expect(head).toContain("WebSite");
  });

  it("normalizes canonical URLs, omits canonicals on 404 metadata, and sets article OG tags on blogs", () => {
    expect(canonicalUrlForPath("/")).toBe("https://bestconvert.site/");
    expect(canonicalUrlForPath("/merge-pdf/")).toBe("https://bestconvert.site/merge-pdf");

    const homeMeta = pageMetadata("Free PDF Converter Online — BestConvert", "Desc", "/");
    expect(homeMeta.alternates?.canonical).toBe("https://bestconvert.site/");
    expect((homeMeta.openGraph as { url?: string })?.url).toBe("https://bestconvert.site/");

    const notFoundMeta = pageMetadata("Page not found — BestConvert", "Missing", "/404", false, undefined, {
      includeCanonical: false,
      omitRobots: true,
    });
    expect(notFoundMeta.alternates).toBeUndefined();
    expect(notFoundMeta.robots).toBeUndefined();

    const blogMeta = pageMetadata(
      "Compress PDF Under 100KB or 200KB Free — BestConvert",
      "Blog desc",
      "/blog/compress-pdf-under-100kb-200kb",
      true,
      "/blog/pdf-compression-profiles.png",
      {
        ogType: "article",
        publishedTime: "2026-11-12",
        authors: ["BestConvert Editorial Team"],
        imageAlt: "How to Compress PDFs Under 100KB or 200KB",
      },
    );
    expect(blogMeta.alternates?.canonical).toBe("https://bestconvert.site/blog/compress-pdf-under-100kb-200kb");
    expect((blogMeta.openGraph as { type?: string })?.type).toBe("article");
  });

  it("marks tool pages and unknown addresses", () => {
    const tool = buildHeadTags(
      { title: "Merge PDF Online Free — BestConvert", description: "Combine PDFs.", path: "/merge-pdf" },
      "https://bestconvert.site",
    );
    expect(tool).toContain("SoftwareApplication");
    expect(tool).toContain("FAQPage");
    expect(tool).toContain("Can I change the page order before merging?");
    expect(statusForPath("/merge-pdf")).toBe(200);
    expect(statusForPath("/not-a-tool")).toBe(404);
    expect(statusForPath("/help")).toBe(200);
    expect(statusForPath("/contact")).toBe(200);
  });

  it("lists all 50 indexable URLs in publicPaths and sitemap.xml and configures robots.txt", () => {
    const paths = publicPaths();
    expect(paths).toHaveLength(50);
    expect(paths).toContain("/");
    expect(paths).toContain("/contact");
    expect(paths).toContain("/bestconvert-vs-smallpdf");
    expect(paths).toContain("/bestconvert-vs-ilovepdf");
    expect(paths).toContain("/bestconvert-vs-sejda");
    expect(paths).toContain("/pdf-statistics");
    expect(paths).toContain("/blog/best-free-pdf-converter-online-no-account");
    expect(paths).toContain("/blog/how-to-merge-pdf-online-free-without-watermark");
    expect(paths).toContain("/blog/how-to-compress-pdf-online-free-without-losing-quality");
    expect(paths).toContain("/blog/how-to-convert-pdf-to-jpg-online-free-high-quality");
    expect(paths).toContain("/blog/best-smallpdf-alternative-free");
    expect(paths).toContain("/merge-pdf");
    expect(paths).toContain("/pdf-to-pdfa");
    expect(paths).toContain("/sign-pdf");
    expect(paths).toContain("/edit-pdf");
    expect(paths).toContain("/ocr-pdf");
    expect(paths).toContain("/protect-pdf");

    const entries = sitemap();
    expect(entries).toHaveLength(50);
    expect(entries.map((e) => e.url)).toContain("https://bestconvert.site/");
    expect(entries.map((e) => e.url)).toContain("https://bestconvert.site/merge-pdf");
    expect(entries.map((e) => e.url)).toContain("https://bestconvert.site/bestconvert-vs-smallpdf");
    expect(entries.map((e) => e.url)).toContain("https://bestconvert.site/bestconvert-vs-ilovepdf");
    expect(entries.map((e) => e.url)).toContain("https://bestconvert.site/bestconvert-vs-sejda");
    expect(entries.map((e) => e.url)).toContain("https://bestconvert.site/pdf-statistics");
    expect(entries.map((e) => e.url)).toContain("https://bestconvert.site/blog/best-free-pdf-converter-online-no-account");
    expect(entries.map((e) => e.url)).toContain("https://bestconvert.site/blog/how-to-merge-pdf-online-free-without-watermark");
    expect(entries.map((e) => e.url)).toContain("https://bestconvert.site/blog/how-to-compress-pdf-online-free-without-losing-quality");
    expect(entries.map((e) => e.url)).toContain("https://bestconvert.site/blog/how-to-convert-pdf-to-jpg-online-free-high-quality");
    expect(entries.map((e) => e.url)).toContain("https://bestconvert.site/blog/best-smallpdf-alternative-free");
    const blogEntry = entries.find((e) => e.url.endsWith("/blog/compress-pdf-under-100kb-200kb"));
    expect(blogEntry?.lastModified).toBeTruthy();

    const robotsConfig = robots();
    expect(robotsConfig.sitemap).toBe("https://bestconvert.site/sitemap.xml");
    expect(robotsConfig.rules).toEqual([
      { userAgent: "*", allow: "/", disallow: ["/api/"] },
      { userAgent: "GPTBot", allow: "/", disallow: ["/api/"] },
      { userAgent: "ClaudeBot", allow: "/", disallow: ["/api/"] },
      { userAgent: "PerplexityBot", allow: "/", disallow: ["/api/"] },
      { userAgent: "Google-Extended", allow: "/", disallow: ["/api/"] },
      { userAgent: "Bingbot", allow: "/", disallow: ["/api/"] },
      { userAgent: "CCBot", allow: "/", disallow: ["/api/"] },
    ]);
  });

  it("gives every working tool and blog article a unique BestConvert title with zero Convarter typos", () => {
    const titles = new Set<string>();
    const descriptions = new Set<string>();
    for (const tool of availableTools()) {
      expect(titles.has(tool.seoTitle)).toBe(false);
      expect(descriptions.has(tool.seoDescription)).toBe(false);
      titles.add(tool.seoTitle);
      descriptions.add(tool.seoDescription);
      expect(tool.seoTitle).toMatch(/— BestConvert$/);
      expect(tool.seoTitle.toLowerCase()).not.toContain("convarter");
      expect(tool.seoDescription.toLowerCase()).not.toContain("convarter");
      expect(tool.seoTitle.length).toBeLessThan(70);
      expect(tool.seoDescription.length).toBeGreaterThan(80);
      expect(tool.seoDescription.length).toBeLessThan(180);
      const copy = getToolCopy(tool.slug);
      expect(copy?.faqs.length).toBeGreaterThanOrEqual(3);
      expect(copy?.heading).toBeTruthy();
      for (const slug of copy?.related ?? []) {
        expect(getTool(slug)?.status).toBe("available");
      }
    }

    for (const blog of getAllBlogs()) {
      expect(titles.has(blog.seoTitle)).toBe(false);
      expect(descriptions.has(blog.seoDescription)).toBe(false);
      titles.add(blog.seoTitle);
      descriptions.add(blog.seoDescription);
      expect(blog.seoTitle).toMatch(/— BestConvert$/);
      expect(blog.seoTitle.toLowerCase()).not.toContain("convarter");
      expect(blog.seoDescription.toLowerCase()).not.toContain("convarter");
    }
  });

  it("escapes characters in titles", () => {
    const head = buildHeadTags(
      { title: `Tom & "Jerry"`, description: "A <description>", path: "/help" },
      "https://bestconvert.site",
    );
    expect(head).toContain("Tom &amp; &quot;Jerry&quot;");
    expect(head).toContain("A &lt;description&gt;");
  });

  it("enriches schema with FutureSolutionAI parentOrganization, creator and ecosystem sameAs", () => {
    const homeHead = buildHeadTags(
      { title: "Free PDF Converter Online — BestConvert", description: "Home description.", path: "/" },
      "https://bestconvert.site",
    );
    expect(homeHead).toContain("FutureSolutionAI");
    expect(homeHead).toContain("https://futuresolutionai.com");
    expect(homeHead).toContain("https://imagecustomize.site");
    expect(homeHead).toContain("https://bestdownloader.site");

    const toolHead = buildHeadTags(
      { title: "Merge PDF Online Free — BestConvert", description: "Merge tool.", path: "/merge-pdf" },
      "https://bestconvert.site",
    );
    expect(toolHead).toContain('"creator":{"@type":"Organization","name":"FutureSolutionAI","url":"https://futuresolutionai.com"}');
    expect(toolHead).toContain('"parentOrganization":{"@type":"Organization","name":"FutureSolutionAI","url":"https://futuresolutionai.com"}');
  });

  it("supports blog routing, article OG type, BlogPosting schema, and sitemap inclusion", () => {
    expect(statusForPath("/blog")).toBe(200);
    expect(statusForPath("/blog/compress-pdf-under-100kb-200kb")).toBe(200);
    expect(statusForPath("/blog/not-a-real-blog")).toBe(404);

    const paths = publicPaths();
    expect(paths).toContain("/blog");
    expect(paths).toContain("/blog/compress-pdf-under-100kb-200kb");
    expect(paths).toContain("/blog/convert-pdf-tables-to-excel-cleanly");
    expect(paths).toContain("/blog/pdf-vs-pdfa-long-term-archiving-guide");
    expect(paths).toContain("/blog/prepare-jpg-images-before-merging-pdf");
    expect(paths).toContain("/blog/convert-word-to-pdf-without-formatting-issues");
    expect(paths).toContain("/blog/how-to-split-pdf-extract-pages-securely");

    const blogHead = buildHeadTags(
      {
        title: "Compress PDF Under 100KB or 200KB Free — BestConvert",
        description: "Compress PDF under 100KB guide.",
        path: "/blog/compress-pdf-under-100kb-200kb",
      },
      "https://bestconvert.site",
    );
    expect(blogHead).toContain('property="og:type" content="article"');
    expect(blogHead).toContain("BlogPosting");
    expect(blogHead).toContain("BreadcrumbList");
    expect(blogHead).toContain("How to Compress PDFs Under 100KB or 200KB");
  });

  it("generates valid JSON-LD and BreadcrumbList structured data across trust, directory, and support pages", () => {
    for (const p of ["/contact", "/privacy", "/terms", "/help", "/about", "/tools", "/convert-pdf"]) {
      expect(statusForPath(p)).toBe(200);
      expect(publicPaths()).toContain(p);
      const data = JSON.stringify(structuredData({ title: `Title ${p}`, description: "Desc", path: p }, "https://bestconvert.site"));
      expect(() => JSON.parse(data)).not.toThrow();
      expect(data.toLowerCase()).not.toContain("convarter");
    }

    const helpHead = buildHeadTags(
      {
        title: "PDF Tool Help & Limits — BestConvert",
        description: "Help description.",
        path: "/help",
      },
      "https://bestconvert.site",
    );
    expect(helpHead).toContain("WebPage");
    expect(helpHead).toContain("FAQPage");
    expect(helpHead).toContain("BreadcrumbList");
    expect(helpHead).toContain("Which tools accept multiple files vs. one file at a time?");
    expect(helpHead).not.toContain("until a server restart");

    const contactJson = JSON.stringify(
      structuredData({ title: "Contact Us — BestConvert", description: "Contact", path: "/contact" }, "https://bestconvert.site"),
    );
    expect(contactJson).toContain("ContactPage");
    expect(contactJson).toContain("BreadcrumbList");

    const aboutJson = JSON.stringify(
      structuredData({ title: "About BestConvert", description: "About", path: "/about" }, "https://bestconvert.site"),
    );
    expect(aboutJson).toContain("AboutPage");
  });
});
