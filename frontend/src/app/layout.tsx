import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Suspense } from "react";
import { GoogleAnalytics } from "@/components/analytics/GoogleAnalytics";
import {
  ANALYTICS_BROWSER_GUARD_IIFE,
  ANALYTICS_HOST_GUARD_IIFE,
  CLARITY_PROJECT_ID,
  GA_MEASUREMENT_ID,
} from "@/lib/ga";
import { adsenseClient } from "@/lib/ads";
import { AdSlot } from "@/components/ads/AdSlot";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { LimitsProvider } from "@/components/limits/LimitsProvider";
import { siteOrigin } from "@/lib/metadata";
import { container, focusRing } from "@/lib/utils";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteOrigin()),
  title: "Free PDF Converter Online — BestConvert",
  description: "Free PDF converter to merge, split, compress, rotate, and convert documents. Files are processed for the task and then deleted.",
  applicationName: "BestConvert",
  icons: { icon: "/favicon.svg" },
  manifest: "/site.webmanifest",
};

export const viewport = {
  themeColor: "#0C5F5A",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  const adsensePublisherId = adsenseClient();

  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
        <script
          async
          src="https://fundingchoicesmessages.google.com/i/pub-5871594289590523?ers=1"
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){function signalGooglefcPresent(){if(!window.frames['googlefcPresent']){if(document.body){const iframe=document.createElement('iframe');iframe.style='width:0;height:0;border:none;z-index:-1000;left:-1000px;top:-1000px;';iframe.style.display='none';iframe.name='googlefcPresent';document.body.appendChild(iframe);}else{setTimeout(signalGooglefcPresent,0);}}}signalGooglefcPresent();})();`,
          }}
        />
        <script
          id="convarter-adsense"
          async
          crossOrigin="anonymous"
          src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(adsensePublisherId)}`}
        />
        <script
          type="text/javascript"
          dangerouslySetInnerHTML={{
            __html: `
              if (${ANALYTICS_BROWSER_GUARD_IIFE}) {
                (function(c,l,a,r,i,t,y){
                    c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
                    t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
                    y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
                })(window, document, "clarity", "script", "${CLARITY_PROJECT_ID}");
              }
            `,
          }}
        />
      </head>
      <body className="font-sans">
        <script
          dangerouslySetInnerHTML={{
            __html: `
              if (${ANALYTICS_HOST_GUARD_IIFE}) {
                window.dataLayer = window.dataLayer || [];
                function gtag(){window.dataLayer.push(arguments);}
                window.gtag = window.gtag || gtag;
                if (!document.getElementById("bestconvert-gtag-js")) {
                  var gaScript = document.createElement("script");
                  gaScript.id = "bestconvert-gtag-js";
                  gaScript.async = true;
                  gaScript.src = "https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}";
                  document.head.appendChild(gaScript);
                }
                window.gtag("js", new Date());
                window.gtag("config", "${GA_MEASUREMENT_ID}", { send_page_view: false });
              }
            `,
          }}
        />
        <Suspense fallback={null}>
          <GoogleAnalytics />
        </Suspense>
        <LimitsProvider>
          <div className="flex min-h-screen flex-col">
            <a href="#main" className={`sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-3 focus:py-2 ${focusRing}`}>
              Skip to content
            </a>
            <Header />
            <AdSlot slot="header" className={`${container} pt-4`} />
            <main id="main" className="flex-1">
              {children}
            </main>
            <Footer />
          </div>
        </LimitsProvider>
      </body>
    </html>
  );
}
