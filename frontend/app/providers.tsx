"use client";

import { InMemoryStorageProvider } from "@/fhevm/GenericStringStorage";
import { MetaMaskEthersSignerProvider } from "@/hooks/metamask/useMetaMaskEthersSigner";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <MetaMaskEthersSignerProvider initialMockChains={{ 31337: "http://localhost:8545" }}>
      <InMemoryStorageProvider>{children}</InMemoryStorageProvider>
    </MetaMaskEthersSignerProvider>
  );
}


