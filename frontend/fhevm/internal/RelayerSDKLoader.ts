import { SDK_CDN_URL, SDK_CDN_URL_FALLBACKS } from "./constants";

export type TraceType = ((...args: unknown[]) => void) | undefined;

export type FhevmWindowType = Window & {
  relayerSDK: any & { __initialized__?: boolean };
};

export function isFhevmWindowType(
  w: any,
  trace?: TraceType
): w is FhevmWindowType {
  const ok = typeof w !== "undefined" && w && "relayerSDK" in w;
  if (!ok && trace) trace("relayerSDK missing on window");
  return ok;
}

export function isFhevmRelayerSDKType(sdk: any, trace?: TraceType) {
  const ok = sdk && typeof sdk.initSDK === "function" && typeof sdk.createInstance === "function";
  if (!ok && trace) trace("relayerSDK invalid shape");
  return ok;
}

export class RelayerSDKLoader {
  private _trace?: TraceType;
  constructor(options: { trace?: TraceType }) {
    this._trace = options.trace;
  }
  public load(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (typeof window === "undefined") {
        reject(new Error("window is undefined"));
        return;
      }
      if ("relayerSDK" in window) {
        if (!isFhevmRelayerSDKType((window as any).relayerSDK, this._trace)) {
          reject(new Error("SDK object invalid"));
          return;
        }
        resolve();
        return;
      }
      const candidates: string[] = [SDK_CDN_URL, ...SDK_CDN_URL_FALLBACKS];
      const tryNext = (index: number) => {
        if (index >= candidates.length) {
          reject(new Error(`Failed to load Relayer SDK from candidates: ${candidates.join(", ")}`));
          return;
        }
        const url = candidates[index];
        const script = document.createElement("script");
        script.src = url;
        script.type = "text/javascript";
        script.async = true;
        script.onload = () => {
          if (!isFhevmWindowType(window as any, this._trace)) {
            tryNext(index + 1);
            return;
          }
          resolve();
        };
        script.onerror = () => {
          if (this._trace) this._trace(`Failed to load Relayer SDK from ${url}`);
          tryNext(index + 1);
        };
        document.head.appendChild(script);
      };
      tryNext(0);
    });
  }
}


