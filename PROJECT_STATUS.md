# Project status

Last updated: 2026-12-10

## Verified

- Frontend: Next.js 15 App Router (`output: "standalone"`), TypeScript (`tsc --noEmit`), and full Vitest suite passing across SEO metadata, structured data, blog content, contact validation/mailer, rate limiting, AdSense policy guards, and end-to-end GA4 tracking across all 22 tools.
- Backend: FastAPI converter service with PyMuPDF 2, pypdf, Pillow, python-docx, openpyxl, python-pptx, Tesseract OCR, LibreOffice, Ghostscript, and Playwright Chromium, covered by pytest suites (`test_api.py`, `test_convert.py`, `test_new_tools.py`, `test_ranges.py`, `test_safety.py`, `test_ssrf.py`, `test_cleanup.py`).
- Security & Pre-Deploy Scans: Gitleaks, Trivy, Semgrep, and ClamAV verified clean.

## Completed

- **22 Working PDF & Document Tools**: Merge PDF, Split PDF, Compress PDF, Rotate PDF, PDF to JPG, JPG to PDF, PDF to Word, Word to PDF, PDF to Excel, Excel to PDF, PDF to PowerPoint, PowerPoint to PDF, HTML to PDF (file & SSRF-hardened URL mode), PDF to PDF/A, Edit PDF, Watermark PDF, Page numbers, Repair PDF, OCR PDF, Protect PDF, Unlock PDF, and Sign PDF.
- **Editorial & Trust Content**:
  - 10 long-form PDF workflow guides under `/blog` (`717–1,070` words each) with original `1200×630` diagrams, FAQs, and `BlogPosting` + `FAQPage` + `BreadcrumbList` JSON-LD.
  - Audited trust and support pages (`/about`, `/contact`, `/privacy`, `/terms`, `/help`) aligned with actual file retention, analytics/advertising disclosures, and per-tool limits.
  - Working `/contact` form backed by `/api/v1/contact` with validation, honeypot/timing anti-spam checks, SHA-256 IP rate limiting, SQLite storage, and optional SMTP notification delivery.
- **Technical SEO**:
  - Standardized `BestConvert` brand across all 41 indexable pages (`/` + 8 hub/trust pages + 22 tools + 10 blog posts), `1200×630` Open Graph images, self-referencing canonicals, `www.bestconvert.site` → `https://bestconvert.site` permanent redirect, `sitemap.xml` (41 URLs), and `robots.txt`.
  - Clean `noindex` 404 responses without self-referencing canonicals or duplicate robots tags.
- **Analytics & AdSense Readiness**:
  - Direct `gtag.js` GA4 integration (`G-WGB9EGCRD6`) and Microsoft Clarity (`zafsgpln72`) gated to production public domains and non-internal paths, with deduplicated PII-free `page_view`, `file_upload`, `conversion_start`, `conversion_success`, `conversion_failure` (client & server), and `file_download` events across all 22 tools.
  - Google AdSense (`ca-pub-5871594289590523`, `/ads.txt`, Auto Ads, and `<AdSlot>` units) configured without duplicate script injection and suppressed on 404/non-indexable error screens.
- **Storage, Limits & Hardening**:
  - Standardized limits (`25 MB` per file, `100 MB` per task, up to `20` files on multi-file/overlay tasks, `150` pages per PDF, `10 MB` remote HTML response cap) across frontend, Next.js streaming body caps, and FastAPI backend.
  - Immediate post-job deletion of `inputs/`, `parts/`, `wm/`, `sig/`, `edit_images/`, and isolated per-job `TMPDIR` scratch folders, with ~1-hour output retention and crash-resilient periodic cleanup.
  - Per-IP sliding-window rate limiting on `/api/v1/tools/[tool]`, `/api/v1/tools/preview`, and `/api/v1/contact`, plus HTTP security headers on both API and page routes.

## Known Operational Requirements

- **Container Egress Firewall (`egress_net`)**: Enforce host/cloud firewall rules (`DOCKER-USER` chain, see `docs/SECURITY.md`) to block private, loopback, link-local, and cloud metadata IP egress from the backend container alongside Python's single-resolution IP pinning.
- **SMTP Configuration**: Set `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `CONTACT_FROM_EMAIL`, and `CONTACT_TO_EMAIL` in production `.env` if automatic email notifications are desired in addition to SQLite storage.
- **EEA/UK Consent Management (CMP)**: Enable Google's GDPR/EEA consent message inside the Google AdSense Privacy & Messaging console if serving traffic from EEA, UK, or Switzerland.
