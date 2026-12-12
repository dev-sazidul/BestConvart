"use client";

import { AdSlot } from "@/components/ads/AdSlot";
import { PrivacySettingsButton } from "@/components/ads/PrivacySettingsButton";
import { useLimits } from "@/components/limits/LimitsProvider";
import { Link } from "@/components/ui/Link";
import { container, focusRing } from "@/lib/utils";

const link = `font-semibold text-primary underline-offset-2 hover:underline ${focusRing} rounded-sm`;

export function PrivacyPage() {
  const limits = useLimits();
  const hours = Math.max(1, Math.round(limits.job_ttl_seconds / 3600));
  const ttlLabel = hours === 1 ? "about 1 hour" : `about ${hours} hours`;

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
            Privacy Policy
          </li>
        </ol>
      </nav>

      <header className="mt-6">
        <p className="text-sm font-semibold text-primary">Privacy</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
          Privacy Policy
        </h1>
        <p className="mt-2 text-xs text-muted">
          Last updated: December 6, 2026 · Applies to bestconvert.site (operated by BestConvert under{" "}
          <a
            href="https://futuresolutionai.com/"
            target="_blank"
            rel="noopener noreferrer"
            className={link}
          >
            FutureSolutionAI
          </a>
          )
        </p>
      </header>

      <AdSlot slot="content" className="mt-8" />

      <div className="mt-8 space-y-8 text-sm leading-7 text-muted">
        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-ink">1. Scope and overview</h2>
          <p>
            This Privacy Policy explains what data <strong className="font-semibold text-ink">BestConvert</strong> (<code>bestconvert.site</code>) processes when you use our 22 online PDF and document tools, browse our guides, or submit a message through our Contact form. BestConvert does not require user registration, accounts, or logins to process documents.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-ink">
            2. Uploaded files, processing, and retention lifecycle
          </h2>
          <p>
            Files you upload are transmitted over HTTPS to our web application and streamed to our internal Python conversion service solely to complete the tool action you selected. Every task runs inside an isolated per-job server directory with restricted filesystem permissions—never in a public web folder or permanent user document library—and uploaded files are never sent to third-party AI services or external conversion APIs.
          </p>
          <ul className="list-disc space-y-2 pl-5">
            <li>
              <strong className="font-semibold text-ink">Primary inputs, secondary overlays, and temporary working files:</strong> When a tool finishes successfully, the job&apos;s primary <code>inputs/</code> folder, secondary overlay image folders (<code>wm/</code> in <Link to="/watermark-pdf" className={link}>Watermark PDF</Link>, <code>sig/</code> in <Link to="/sign-pdf" className={link}>Sign PDF</Link>, and <code>edit_images/</code> in <Link to="/edit-pdf" className={link}>Edit PDF</Link>), intermediate <code>parts/</code> files, and isolated converter temporary directories are all deleted immediately—leaving only the finished output file and its minimal job manifest in the job folder.
            </li>
            <li>
              <strong className="font-semibold text-ink">Page previews:</strong> Interactive page previews generated in <Link to="/edit-pdf" className={link}>Edit PDF</Link> and <Link to="/sign-pdf" className={link}>Sign PDF</Link> use a temporary preview folder that is deleted immediately as soon as the preview image is returned.
            </li>
            <li>
              <strong className="font-semibold text-ink">Finished outputs and periodic cleanup:</strong> Generated download files remain available for {ttlLabel} (<code>{limits.job_ttl_seconds}</code> seconds by default). An automated cleanup loop runs every 5 minutes—retrying any transient filesystem deletion errors, sweeping unrecorded orphan folders, and also purging expired jobs immediately if an expired download URL is requested—so physical deletion from disk occurs at or shortly after the expiry timestamp.
            </li>
            <li>
              <strong className="font-semibold text-ink">Failed, timed-out, and cancelled tasks:</strong> Files that fail validation or encounter processing errors are discarded right away, and isolated worker temporary folders are removed after the child process stops. If a browser disconnects or cancels during upload or processing, the job folder is discarded immediately (or as soon as an in-flight worker stops), and any incomplete leftover directories are swept on service startup.
            </li>
            <li>
              <strong className="font-semibold text-ink">Container restarts and persistent volumes:</strong> Production storage uses a persistent Docker volume so valid, unexpired downloads remain reachable across routine container restarts until their normal {ttlLabel} expiration window ends. Restarting a container does not extend file retention past expiration.
            </li>
            <li>
              <strong className="font-semibold text-ink">HTML to PDF public URLs:</strong> When you use URL mode in <Link to="/html-to-pdf" className={link}>HTML to PDF</Link>, our backend fetches the public <code>http://</code> or <code>https://</code> address you entered directly to render the PDF while blocking private and local network addresses.
            </li>
          </ul>
          <p>
            <strong className="font-semibold text-ink">Passwords and technical metadata:</strong> Passwords entered in <Link to="/protect-pdf" className={link}>Protect PDF</Link> or <Link to="/unlock-pdf" className={link}>Unlock PDF</Link> are used only in memory during that task and are never logged or written to our database. Application logs and our internal SQLite <code>Job</code> table record non-content operational metadata (tool slug, job status, error code, input/output byte counts, generic output filename, and timestamps, with download URLs masked in HTTP logs; non-content <code>Job</code> metadata rows remain in SQLite unless administratively cleared). We do not log or index the text or visual contents inside your documents.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-ink">3. Contact form data</h2>
          <p>
            When you submit an inquiry on our <Link to="/contact" className={link}>Contact page</Link>, we collect the <strong className="font-semibold text-ink">name</strong>, <strong className="font-semibold text-ink">email address</strong>, <strong className="font-semibold text-ink">subject</strong>, and <strong className="font-semibold text-ink">message</strong> you enter so our team can review and respond to your request.
          </p>
          <p>
            To prevent automated spam and enforce our submission limit (up to 5 messages per 15 minutes), the server checks a hidden honeypot field, form fill timing, link count, and a <strong className="font-semibold text-ink">one-way SHA-256 hash</strong> of the request IP address. Your raw IP address is not stored in the contact database table.
          </p>
          <p>
            Valid submissions are stored in BestConvert&apos;s SQLite database on persistent server storage with a Reference ID. There is no automated time-based purge for contact messages; records remain stored until reviewed or administratively deleted. When SMTP mail configuration is enabled on the server, your submission details and Reference ID are also transmitted through the configured SMTP mail provider to notify our team. Contact information is never sold or shared with advertising networks.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-ink">
            4. Cookies, analytics, and advertising technologies
          </h2>
          <p>
            BestConvert uses cookies and similar browser identifiers through third-party analytics, usability, and advertising services to understand site usage, diagnose interface issues, and fund free access to our tools:
          </p>
          <ul className="list-disc space-y-2 pl-5">
            <li>
              <strong className="font-semibold text-ink">Google Analytics 4 (Measurement ID <code>G-WGB9EGCRD6</code>):</strong> Loads Google&apos;s <code>gtag.js</code> script from <code>googletagmanager.com</code> to measure page views, navigation paths, and aggregate device/browser statistics using first-party analytics cookies (such as <code>_ga</code> and <code>_ga_*</code>).
            </li>
            <li>
              <strong className="font-semibold text-ink">Microsoft Clarity (Project ID <code>zafsgpln72</code>):</strong> Loads Microsoft Clarity from <code>clarity.ms</code> to capture aggregated interaction telemetry—such as clicks, scroll depth, and layout rendering behavior—using cookies and client identifiers (such as <code>_clck</code> and <code>_clsk</code>) so we can spot broken layouts and improve usability.
            </li>
            <li>
              <strong className="font-semibold text-ink">Google AdSense (Publisher ID <code>ca-pub-5871594289590523</code>):</strong> Loads <code>adsbygoogle.js</code> from <code>pagead2.googlesyndication.com</code> to serve and measure advertisements. Google and its partners may set and read advertising cookies or similar identifiers to show personalized or non-personalized ads based on your visits to this site and other websites, and to prevent ad fraud.
            </li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-ink">5. Third-party services summary</h2>
          <p>
            Aside from Google Analytics 4, Microsoft Clarity, Google AdSense, and an optional SMTP mail server for Contact form notifications, pages on <code>bestconvert.site</code> load the <code>Plus Jakarta Sans</code> web font from <strong className="font-semibold text-ink">Google Fonts</strong> (<code>fonts.googleapis.com</code> and <code>fonts.gstatic.com</code>), which receives standard browser HTTP request headers (such as IP address and user-agent) to deliver font files. None of these third-party services receive the PDFs, images, or Office files you upload to our tools.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-ink">6. Your choices and controls</h2>
          <ul className="list-disc space-y-2 pl-5">
            <li>
              <strong className="font-semibold text-ink">Consent &amp; privacy messaging (applicable regions):</strong> Where Google AdSense Privacy &amp; Messaging consent prompts are active for your region (such as the EEA, UK, Switzerland, or applicable US states), you can review or update your advertising and cookie preferences at any time using Google&apos;s privacy link or the site&apos;s consent settings control when shown.{" "}
              <PrivacySettingsButton variant="inline" />
            </li>
            <li>
              <strong className="font-semibold text-ink">Browser cookie controls:</strong> You can block, restrict, or clear cookies at any time in your browser settings. Core PDF uploads and downloads continue to work when third-party or analytics cookies are blocked.
            </li>
            <li>
              <strong className="font-semibold text-ink">Advertising preferences:</strong> Manage or opt out of personalized Google advertising in{" "}
              <a
                href="https://adssettings.google.com"
                target="_blank"
                rel="noopener noreferrer"
                className={link}
              >
                Google Ads Settings
              </a>{" "}
              and learn how Google uses information from partner sites at{" "}
              <a
                href="https://policies.google.com/technologies/partner-sites"
                target="_blank"
                rel="noopener noreferrer"
                className={link}
              >
                Google Privacy &amp; Terms
              </a>
              .
            </li>
            <li>
              <strong className="font-semibold text-ink">Analytics and session telemetry:</strong> You can disable Google Analytics measurement in your browser with the{" "}
              <a
                href="https://tools.google.com/dlpage/gaoptout"
                target="_blank"
                rel="noopener noreferrer"
                className={link}
              >
                Google Analytics Opt-out Browser Add-on
              </a>
              , and review Microsoft&apos;s data practices and opt-out options in the{" "}
              <a
                href="https://privacy.microsoft.com/privacystatement"
                target="_blank"
                rel="noopener noreferrer"
                className={link}
              >
                Microsoft Privacy Statement
              </a>
              .
            </li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-ink">7. Policy updates and contact</h2>
          <p>
            Please upload only documents you are authorized to process and avoid sending confidential file contents through the Contact form. When we update this Privacy Policy to reflect technical or operational changes, we revise the &ldquo;Last updated&rdquo; date at the top of this page. For privacy questions or requests regarding a Contact submission (include your Reference ID if available), reach us via our{" "}
            <Link to="/contact" className={link}>Contact page</Link> or read our{" "}
            <Link to="/terms" className={link}>Terms of Service</Link> and{" "}
            <Link to="/about" className={link}>About page</Link>.
          </p>
        </section>
      </div>
    </article>
  );
}
