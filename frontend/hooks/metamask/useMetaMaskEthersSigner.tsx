"use client";

import React, { createContext, useContext, useMemo, useRef, useState } from "react";
import { BrowserProvider, ethers } from "ethers";

type Ctx = {
  provider: ethers.Eip1193Provider | undefined;
  chainId: number | undefined;
  accounts: string[] | undefined;
  isConnected: boolean;
  connect: () => Promise<void>;
  ethersSigner: ethers.JsonRpcSigner | undefined;
  ethersReadonlyProvider: ethers.ContractRunner | undefined;
  sameChain: React.RefObject<(chainId: number | undefined) => boolean>;
  sameSigner: React.RefObject<(signer: ethers.JsonRpcSigner | undefined) => boolean>;
  initialMockChains: Readonly<Record<number, string>> | undefined;
};

const CtxImpl = createContext<Ctx | undefined>(undefined);

export const MetaMaskEthersSignerProvider: React.FC<{
  children: React.ReactNode;
  initialMockChains?: Readonly<Record<number, string>>;
}> = ({ children, initialMockChains }) => {
  const [provider, setProvider] = useState<ethers.Eip1193Provider | undefined>();
  const [chainId, setChainId] = useState<number | undefined>(undefined);
  const [accounts, setAccounts] = useState<string[] | undefined>(undefined);
  const [signer, setSigner] = useState<ethers.JsonRpcSigner | undefined>();

  const sameChain = useRef<(chainId: number | undefined) => boolean>((c) => c === chainId);
  const sameSigner = useRef<(s: ethers.JsonRpcSigner | undefined) => boolean>((s) => s?.address === signer?.address);

  const connect = async () => {
    const eth = (window as any).ethereum as ethers.Eip1193Provider | undefined;
    if (!eth) throw new Error("No ethereum provider");
    const browserProvider = new BrowserProvider(eth);
    const signer = await browserProvider.getSigner();
    const network = await browserProvider.getNetwork();
    const accs = await eth.request({ method: "eth_requestAccounts" });
    setProvider(eth);
    setSigner(signer);
    setChainId(Number(network.chainId));
    setAccounts(accs as string[]);
  };

  const value: Ctx = useMemo(
    () => ({
      provider,
      chainId,
      accounts,
      isConnected: Boolean(accounts && accounts.length > 0),
      connect,
      ethersSigner: signer,
      ethersReadonlyProvider: provider ? new BrowserProvider(provider) : undefined,
      sameChain,
      sameSigner,
      initialMockChains,
    }),
    [provider, chainId, accounts, signer, initialMockChains]
  );

  return <CtxImpl.Provider value={value}>{children}</CtxImpl.Provider>;
};

export const useMetaMaskEthersSigner = () => {
  const ctx = useContext(CtxImpl);
  if (!ctx) throw new Error("useMetaMaskEthersSigner must be used within provider");
  return ctx;
};


