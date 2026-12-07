"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { trackPageView } from "@/lib/ga";

export function GoogleAnalytics() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const query = searchParams.toString();

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      trackPageView();
    });
    return () => window.cancelAnimationFrame(frame);
  }, [pathname, query]);

  return null;
}
