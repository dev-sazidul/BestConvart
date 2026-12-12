/**
 * Lightweight integration helpers for Google AdSense Privacy & Messaging (googlefc).
 *
 * Reference: https://developers.google.com/funding-choices/fc-api-docs
 *
 * Google's built-in CMP is delivered automatically via the existing adsbygoogle.js
 * tag in RootLayout once messages are published in the Google AdSense dashboard.
 * Once loaded, Google replaces `window.googlefc.callbackQueue` (initially an Array)
 * with a custom queue Object exposing `.push(...)`, so callers must check
 * `typeof queue.push === "function"` rather than `Array.isArray(queue)`.
 */

function hasPushMethod(queue: unknown): queue is { push: (item: GoogleFcCallbackItem) => unknown } {
  return Boolean(queue) && typeof (queue as { push?: unknown }).push === "function";
}

function getOrInitCallbackQueue(win: Window): { push: (item: GoogleFcCallbackItem) => unknown } | null {
  win.googlefc = win.googlefc || {};
  if (!win.googlefc.callbackQueue) {
    win.googlefc.callbackQueue = [];
  }
  return hasPushMethod(win.googlefc.callbackQueue) ? win.googlefc.callbackQueue : null;
}

export function isGoogleCmpRevocationAvailable(
  win: Window | undefined = typeof window !== "undefined" ? window : undefined,
): boolean {
  return typeof win?.googlefc?.showRevocationMessage === "function";
}

export function subscribeGoogleCmpReady(
  onReady: () => void,
  win: Window | undefined = typeof window !== "undefined" ? window : undefined,
): () => void {
  if (!win) return () => {};
  let active = true;
  let notified = false;

  const notifyIfAvailable = () => {
    if (!active || notified) return;
    if (isGoogleCmpRevocationAvailable(win)) {
      notified = true;
      onReady();
    }
  };

  if (isGoogleCmpRevocationAvailable(win)) {
    notifyIfAvailable();
    return () => {
      active = false;
    };
  }

  try {
    const queue = getOrInitCallbackQueue(win);
    if (queue) {
      queue.push({ CONSENT_DATA_READY: notifyIfAvailable });
      queue.push({ INITIAL_US_STATES_OPT_OUT_DATA_READY: notifyIfAvailable });
    }
  } catch {
    // Ignore restricted window or third-party script collisions.
  }

  return () => {
    active = false;
  };
}

export function openGoogleCmpRevocation(
  win: Window | undefined = typeof window !== "undefined" ? window : undefined,
): boolean {
  const showRevocation = win?.googlefc?.showRevocationMessage;
  if (typeof showRevocation !== "function") return false;

  try {
    const queue = getOrInitCallbackQueue(win!);
    if (!queue) return false;
    // Per Google's fc-api-docs, pushing googlefc.showRevocationMessage onto
    // googlefc.callbackQueue is the only supported way to invoke revocation.
    queue.push(showRevocation);
    return true;
  } catch {
    return false;
  }
}
