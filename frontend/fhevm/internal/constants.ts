export const SDK_CDN_URL =
  (typeof window !== "undefined" && (window as any).__RELAYER_SDK_URL) ||
  "https://cdn.zama.ai/relayer-sdk-js/latest/relayer-sdk-js.umd.cjs";

export const SDK_CDN_URL_FALLBACKS: readonly string[] = [
  "https://cdn.zama.ai/relayer-sdk-js/latest/relayer-sdk-js.umd.cjs",
  "https://cdn.zama.ai/relayer-sdk-js/0.2.0/relayer-sdk-js.umd.cjs",
];


