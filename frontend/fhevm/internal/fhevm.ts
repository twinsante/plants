import { Eip1193Provider, JsonRpcProvider } from "ethers";
import type {
  FhevmInstance,
  FhevmInstanceConfigPublicKey,
  FhevmInstanceConfigPublicParams,
} from "../fhevmTypes";
import { RelayerSDKLoader, isFhevmWindowType } from "./RelayerSDKLoader";
import { publicKeyStorageGet, publicKeyStorageSet } from "./PublicKeyStorage";

export class FhevmAbortError extends Error {
  constructor(message = "FHEVM operation was cancelled") {
    super(message);
    this.name = "FhevmAbortError";
  }
}

type FhevmRelayerStatusType =
  | "sdk-loading"
  | "sdk-loaded"
  | "sdk-initializing"
  | "sdk-initialized"
  | "creating";

type MockResolveResult = { isMock: true; chainId: number; rpcUrl: string };
type GenericResolveResult = { isMock: false; chainId: number; rpcUrl?: string };
type ResolveResult = MockResolveResult | GenericResolveResult;

async function getChainId(providerOrUrl: Eip1193Provider | string): Promise<number> {
  if (typeof providerOrUrl === "string") {
    const provider = new JsonRpcProvider(providerOrUrl);
    return Number((await provider.getNetwork()).chainId);
  }
  const chainIdHex = await providerOrUrl.request({ method: "eth_chainId" });
  return Number.parseInt(chainIdHex as string, 16);
}

async function resolve(
  providerOrUrl: Eip1193Provider | string,
  mockChains?: Record<number, string>
): Promise<ResolveResult> {
  const chainId = await getChainId(providerOrUrl);
  let rpcUrl = typeof providerOrUrl === "string" ? providerOrUrl : undefined;
  const _mockChains: Record<number, string> = {
    31337: "http://localhost:8545",
    ...(mockChains ?? {}),
  };
  if (Object.hasOwn(_mockChains, chainId)) {
    if (!rpcUrl) rpcUrl = _mockChains[chainId];
    return { isMock: true, chainId, rpcUrl };
  }
  return { isMock: false, chainId, rpcUrl };
}

const isFhevmInitialized = (): boolean => {
  if (!isFhevmWindowType(window, console.log)) return false;
  return (window as any).relayerSDK.__initialized__ === true;
};

const fhevmLoadSDK = () => new RelayerSDKLoader({ trace: console.log }).load();

const fhevmInitSDK = async (options?: any) => {
  if (!isFhevmWindowType(window, console.log)) {
    throw new Error("window.relayerSDK is not available");
  }
  const result = await (window as any).relayerSDK.initSDK(options);
  (window as any).relayerSDK.__initialized__ = result;
  if (!result) throw new Error("window.relayerSDK.initSDK failed.");
  return true;
};

async function getWeb3Client(rpcUrl: string) {
  const rpc = new JsonRpcProvider(rpcUrl);
  try {
    const version = await rpc.send("web3_clientVersion", []);
    return version;
  } finally {
    rpc.destroy();
  }
}

async function getFHEVMRelayerMetadata(rpcUrl: string) {
  const rpc = new JsonRpcProvider(rpcUrl);
  try {
    const version = await rpc.send("fhevm_relayer_metadata", []);
    return version as any;
  } finally {
    rpc.destroy();
  }
}

async function tryFetchFHEVMHardhatNodeRelayerMetadata(rpcUrl: string) {
  const version = await getWeb3Client(rpcUrl);
  if (typeof version !== "string" || !version.toLowerCase().includes("hardhat")) {
    return undefined;
  }
  try {
    const metadata = await getFHEVMRelayerMetadata(rpcUrl);
    if (!metadata || typeof metadata !== "object") return undefined;
    if (!("ACLAddress" in metadata) || typeof (metadata as any).ACLAddress !== "string" || !(metadata as any).ACLAddress.startsWith("0x")) return undefined;
    if (!("InputVerifierAddress" in metadata) || typeof (metadata as any).InputVerifierAddress !== "string" || !(metadata as any).InputVerifierAddress.startsWith("0x")) return undefined;
    if (!("KMSVerifierAddress" in metadata) || typeof (metadata as any).KMSVerifierAddress !== "string" || !(metadata as any).KMSVerifierAddress.startsWith("0x")) return undefined;
    return metadata as {
      ACLAddress: `0x${string}`;
      InputVerifierAddress: `0x${string}`;
      KMSVerifierAddress: `0x${string}`;
    };
  } catch {
    return undefined;
  }
}

export const createFhevmInstance = async (parameters: {
  provider: Eip1193Provider | string;
  mockChains?: Record<number, string>;
  signal: AbortSignal;
  onStatusChange?: (status: FhevmRelayerStatusType) => void;
}): Promise<FhevmInstance> => {
  const { provider: providerOrUrl, mockChains, signal, onStatusChange } = parameters;
  const throwIfAborted = () => {
    if (signal.aborted) throw new FhevmAbortError();
  };
  const notify = (s: FhevmRelayerStatusType) => onStatusChange && onStatusChange(s);

  const { isMock, rpcUrl } = await resolve(providerOrUrl, mockChains);
  if (isMock) {
    const meta = await tryFetchFHEVMHardhatNodeRelayerMetadata(rpcUrl!);
    if (meta) {
      notify("creating");
      const fhevmMock = await import("./mock/fhevmMock");
      const instance = await fhevmMock.fhevmMockCreateInstance({ rpcUrl, chainId: 31337, metadata: meta });
      throwIfAborted();
      return instance as unknown as FhevmInstance;
    }
  }

  if (!isFhevmWindowType(window, console.log)) {
    notify("sdk-loading");
    await fhevmLoadSDK();
    throwIfAborted();
    notify("sdk-loaded");
  }
  if (!isFhevmInitialized()) {
    notify("sdk-initializing");
    await fhevmInitSDK();
    throwIfAborted();
    notify("sdk-initialized");
  }
  const relayerSDK = (window as any).relayerSDK;
  const aclAddress = relayerSDK.SepoliaConfig.aclContractAddress as `0x${string}`;
  const pub = await publicKeyStorageGet(aclAddress);
  throwIfAborted();
  const config = {
    ...relayerSDK.SepoliaConfig,
    network: providerOrUrl,
    publicKey: pub.publicKey as FhevmInstanceConfigPublicKey | undefined,
    publicParams: pub.publicParams as FhevmInstanceConfigPublicParams,
  };
  notify("creating");
  const instance = await relayerSDK.createInstance(config);
  await publicKeyStorageSet(aclAddress, instance.getPublicKey(), instance.getPublicParams(2048));
  throwIfAborted();
  return instance as FhevmInstance;
};


