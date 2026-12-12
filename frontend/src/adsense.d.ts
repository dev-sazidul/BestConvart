interface GoogleFcCallbackMap {
  CONSENT_API_READY?: () => void;
  CONSENT_DATA_READY?: () => void;
  AD_BLOCK_DATA_READY?: () => void;
  INITIAL_US_STATES_OPT_OUT_DATA_READY?: () => void;
  CONSENT_MODE_DATA_READY?: () => void;
  INITIAL_CCPA_DATA_READY?: () => void;
}

type GoogleFcCallbackItem = (() => void) | GoogleFcCallbackMap;

interface GoogleFcCallbackQueue {
  push: (item: GoogleFcCallbackItem) => unknown;
}

interface GoogleFcApi {
  callbackQueue?: GoogleFcCallbackItem[] | GoogleFcCallbackQueue;
  showRevocationMessage?: () => void;
  ccpa?: {
    openConfirmationDialog?: (callback?: () => void) => void;
    getInitialCcpaStatusEnum?: () => unknown;
  };
}

interface Window {
  adsbygoogle?: Record<string, unknown>[];
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
  googlefc?: GoogleFcApi;
}
