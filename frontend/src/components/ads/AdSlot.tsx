"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { adsenseClient, adsenseSlotId, isAdEligiblePath, type AdSlotId } from "@/lib/ads";
import { cn } from "@/lib/utils";

const formatClass = {
  banner: "min-h-[90px] max-w-[728px]",
  rectangle: "min-h-[250px] max-w-[336px]",
} as const;

export function AdSlot({
  slot,
  format = "banner",
  className,
}: {
  slot: AdSlotId;
  format?: keyof typeof formatClass;
  className?: string;
}) {
  const pathname = usePathname();
  const client = adsenseClient();
  const slotId = adsenseSlotId(slot);
  // Google AdSense Program Policies prohibit serving ad units on 404/error or non-content screens.
  const eligiblePage = isAdEligiblePath(pathname);
  const live = Boolean(client && slotId && eligiblePage);

  useEffect(() => {
    if (!live) return;
    // RootLayout loads adsbygoogle.js with id="convarter-adsense"; check both ids to prevent duplicate script injection.
    if (!document.getElementById("convarter-adsense") && !document.getElementById("converter-adsense")) {
      const script = document.createElement("script");
      script.id = "convarter-adsense";
      script.async = true;
      script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(client)}`;
      script.crossOrigin = "anonymous";
      document.head.appendChild(script);
    }
    const queue = (window.adsbygoogle = window.adsbygoogle || []);
    try {
      queue.push({});
    } catch {
      // A slot that was already filled throws. The next mount requests a new unit.
    }
  }, [client, live, slotId]);

  if (!live) return null;

  return (
    <aside aria-label="Advertisement" className={cn("mx-auto w-full", formatClass[format], className)} data-ad-slot={slot}>
      <ins
        className="adsbygoogle"
        style={{ display: "block" }}
        data-ad-client={client}
        data-ad-slot={slotId}
        data-ad-format={format === "banner" ? "horizontal" : "rectangle"}
        data-full-width-responsive="true"
      />
    </aside>
  );
}
