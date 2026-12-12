import React, { act } from "react";
import { readFileSync } from "node:fs";
import path from "node:path";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PrivacySettingsButton } from "@/components/ads/PrivacySettingsButton";
import {
  isGoogleCmpRevocationAvailable,
  openGoogleCmpRevocation,
  subscribeGoogleCmpReady,
} from "@/lib/cmp";

describe("Google AdSense Privacy & Messaging CMP integration", () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
    delete window.googlefc;
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(async () => {
    await act(async () => {
      root.unmount();
    });
    container.remove();
    delete window.googlefc;
  });

  it("stays inactive and never throws when Google CMP is not active for the visitor", () => {
    expect(isGoogleCmpRevocationAvailable()).toBe(false);
    expect(openGoogleCmpRevocation()).toBe(false);
  });

  it("queues CONSENT_DATA_READY and INITIAL_US_STATES_OPT_OUT_DATA_READY and notifies once when showRevocationMessage is available", () => {
    const onReady = vi.fn();
    const unsubscribe = subscribeGoogleCmpReady(onReady);

    const queue = window.googlefc?.callbackQueue as Array<Record<string, () => void>>;
    expect(Array.isArray(queue)).toBe(true);
    expect(queue).toHaveLength(2);
    expect(typeof queue[0]?.CONSENT_DATA_READY).toBe("function");
    expect(typeof queue[1]?.INITIAL_US_STATES_OPT_OUT_DATA_READY).toBe("function");
    expect(onReady).not.toHaveBeenCalled();

    // Non-regulated region: callbacks fire without showRevocationMessage -> stays hidden
    queue[0].CONSENT_DATA_READY();
    queue[1].INITIAL_US_STATES_OPT_OUT_DATA_READY();
    expect(onReady).not.toHaveBeenCalled();

    // Regulated region: showRevocationMessage becomes available -> notifies once even if both fire
    const showRevocation = vi.fn();
    window.googlefc!.showRevocationMessage = showRevocation;
    queue[0].CONSENT_DATA_READY();
    queue[1].INITIAL_US_STATES_OPT_OUT_DATA_READY();
    expect(onReady).toHaveBeenCalledTimes(1);

    unsubscribe();
  });

  it("works with Google's hydrated non-Array callbackQueue object (post-load) and never calls showRevocationMessage directly", () => {
    const showRevocation = vi.fn();
    const pushedItems: unknown[] = [];

    // Simulate Google Funding Choices replacing callbackQueue Array with a custom Queue Object
    window.googlefc = {
      callbackQueue: {
        push(item: GoogleFcCallbackItem) {
          pushedItems.push(item);
          if (typeof item === "object" && item && "CONSENT_DATA_READY" in item) {
            window.googlefc!.showRevocationMessage = showRevocation;
            item.CONSENT_DATA_READY?.();
          }
        },
      },
    };

    const onReady = vi.fn();
    subscribeGoogleCmpReady(onReady);
    expect(onReady).toHaveBeenCalledTimes(1);
    expect(isGoogleCmpRevocationAvailable()).toBe(true);

    expect(openGoogleCmpRevocation()).toBe(true);
    expect(pushedItems).toContain(showRevocation);
    // Must be queued via callbackQueue.push, not invoked directly
    expect(showRevocation).not.toHaveBeenCalled();

    // Malformed callbackQueue without push must return false instead of calling showRevocationMessage directly
    window.googlefc = {
      callbackQueue: {} as unknown as GoogleFcCallbackQueue,
      showRevocationMessage: showRevocation,
    };
    expect(openGoogleCmpRevocation()).toBe(false);
    expect(showRevocation).not.toHaveBeenCalled();
  });

  it("hides PrivacySettingsButton when CMP is inactive and renders working footer & inline buttons when active", async () => {
    // 1. Inactive CMP: renders null (zero dead buttons or layout shifts)
    await act(async () => {
      root.render(
        <ul>
          <PrivacySettingsButton variant="footer" />
        </ul>,
      );
    });
    expect(container.querySelector("button")).toBeNull();

    // 2. Google CMP becomes ready via hydrated callbackQueue
    const showRevocation = vi.fn();
    const queued = (window.googlefc!.callbackQueue as Array<{ CONSENT_DATA_READY?: () => void }>)[0];
    const pushedAfterHydration: unknown[] = [];
    window.googlefc = {
      showRevocationMessage: showRevocation,
      callbackQueue: {
        push(item: GoogleFcCallbackItem) {
          pushedAfterHydration.push(item);
        },
      },
    };

    await act(async () => {
      queued.CONSENT_DATA_READY?.();
    });

    const footerBtn = container.querySelector("li > button");
    expect(footerBtn?.textContent).toBe("Privacy & cookie settings");

    await act(async () => {
      footerBtn!.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    });
    expect(pushedAfterHydration).toEqual([showRevocation]);

    // 3. Inline variant (used on PrivacyPage) when CMP is already active
    pushedAfterHydration.length = 0;
    await act(async () => {
      root.render(<PrivacySettingsButton variant="inline" />);
    });
    const inlineBtn = container.querySelector("button");
    expect(inlineBtn?.textContent).toBe("Manage privacy & cookie settings");

    await act(async () => {
      inlineBtn!.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    });
    expect(pushedAfterHydration).toEqual([showRevocation]);
  });

  it("preserves AdSense publisher ID, GA4, Clarity, and avoids invented global consent denials in RootLayout", () => {
    const layoutSource = readFileSync(path.resolve(process.cwd(), "src/app/layout.tsx"), "utf8");
    expect(layoutSource).toContain('id="convarter-adsense"');
    expect(layoutSource).toContain("https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=");
    expect(layoutSource).toContain("GA_MEASUREMENT_ID");
    expect(layoutSource).toContain("CLARITY_PROJECT_ID");
    expect(layoutSource).not.toContain("ad_storage");
    expect(layoutSource).not.toContain("analytics_storage");
  });
});
