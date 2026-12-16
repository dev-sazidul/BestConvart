"use client";

import { useEffect, useState } from "react";
import { openGoogleCmpRevocation, subscribeGoogleCmpReady } from "@/lib/cmp";
import { focusRing } from "@/lib/utils";

type PrivacySettingsButtonProps = {
  variant?: "footer" | "inline";
  label?: string;
};

export function PrivacySettingsButton({
  variant = "footer",
  label,
}: PrivacySettingsButtonProps) {
  const [available, setAvailable] = useState(variant === "footer");

  useEffect(() => {
    if (variant === "footer") return;
    return subscribeGoogleCmpReady(() => setAvailable(true));
  }, [variant]);

  if (!available) return null;

  const text =
    label ?? (variant === "footer" ? "Privacy & cookie settings" : "Manage privacy & cookie settings");

  const handleClick = () => {
    openGoogleCmpRevocation();
  };

  if (variant === "inline") {
    return (
      <button
        type="button"
        onClick={handleClick}
        className={`font-semibold text-primary underline-offset-2 hover:underline ${focusRing} rounded-sm`}
      >
        {text}
      </button>
    );
  }

  return (
    <li>
      <button
        type="button"
        onClick={handleClick}
        className={`text-left text-muted hover:text-primary ${focusRing} rounded-sm`}
      >
        {text}
      </button>
    </li>
  );
}
