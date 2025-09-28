"use client";

import { ethers } from "ethers";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { FhevmInstance } from "@/fhevm/fhevmTypes";
import { FhevmDecryptionSignature } from "@/fhevm/FhevmDecryptionSignature";
import { GenericStringStorage } from "@/fhevm/GenericStringStorage";
import { PlantsABI } from "@/abi/PlantsABI";
import { PlantsAddresses } from "@/abi/PlantsAddresses";

export type ClearValueType = { handle: string; clear: string | bigint | boolean };

type PlantsInfoType = {
  abi: typeof PlantsABI.abi;
  address?: `0x${string}`;
  chainId?: number;
  chainName?: string;
};

function getPlantsByChainId(chainId: number | undefined): PlantsInfoType {
  if (!chainId) return { abi: PlantsABI.abi };
  const entry = PlantsAddresses[chainId.toString() as keyof typeof PlantsAddresses];
  if (!("address" in entry) || entry.address === ethers.ZeroAddress) {
    return { abi: PlantsABI.abi, chainId };
  }
  return {
    address: entry?.address as `0x${string}` | undefined,
    chainId: entry?.chainId ?? chainId,
    chainName: entry?.chainName,
    abi: PlantsABI.abi,
  };
}

export const usePlants = (parameters: {
  instance: FhevmInstance | undefined;
  fhevmDecryptionSignatureStorage: GenericStringStorage;
  chainId: number | undefined;
  ethersSigner: ethers.JsonRpcSigner | undefined;
  ethersReadonlyProvider: ethers.ContractRunner | undefined;
  sameChain: React.RefObject<(chainId: number | undefined) => boolean>;
  sameSigner: React.RefObject<(ethersSigner: ethers.JsonRpcSigner | undefined) => boolean>;
}) => {
  const { instance, fhevmDecryptionSignatureStorage, chainId, ethersSigner, ethersReadonlyProvider, sameChain, sameSigner } = parameters;

  const [tokenId, setTokenId] = useState<number | undefined>(undefined);
  const [growthHandle, setGrowthHandle] = useState<string | undefined>(undefined);
  const [clearGrowth, setClearGrowth] = useState<ClearValueType | undefined>(undefined);
  const clearGrowthRef = useRef<ClearValueType>(undefined);
  const [logs, setLogs] = useState<bigint[] | undefined>(undefined);
  const [activityLogs, setActivityLogs] = useState<
    { type: "water" | "growth" | "milestone" | "mint"; message: string; timestamp: string }[] | undefined
  >(undefined);
  const [message, setMessage] = useState<string>("");
  const [isBusy, setIsBusy] = useState<boolean>(false);
  const [isDecrypting, setIsDecrypting] = useState<boolean>(false);

  const plantsRef = useRef<PlantsInfoType | undefined>(undefined);
  const isBusyRef = useRef<boolean>(false);
  const isDecryptingRef = useRef<boolean>(false);

  const plants = useMemo(() => {
    const c = getPlantsByChainId(chainId);
    plantsRef.current = c;
    return c;
  }, [chainId]);

  const isDeployed = useMemo(() => Boolean(plants.address) && plants.address !== ethers.ZeroAddress, [plants]);

  const canMint = useMemo(() => Boolean(plants.address && ethersSigner && !isBusy), [plants.address, ethersSigner, isBusy]);
  const canWater = useMemo(
    () => Boolean(plants.address && ethersSigner && instance && tokenId && !isBusy),
    [plants.address, ethersSigner, instance, tokenId, isBusy]
  );
  const canDecrypt = useMemo(
    () => Boolean(plants.address && ethersSigner && instance && growthHandle && !isDecrypting),
    [plants.address, ethersSigner, instance, growthHandle, isDecrypting]
  );
  const canWaterTen = useMemo(
    () => Boolean(plants.address && ethersSigner && tokenId && !isBusy),
    [plants.address, ethersSigner, tokenId, isBusy]
  );
  const canLevelUp = useMemo(
    () => Boolean(plants.address && ethersSigner && tokenId && !isBusy),
    [plants.address, ethersSigner, tokenId, isBusy]
  );

  const refresh = useCallback(async () => {
    if (!plantsRef.current?.address || !ethersReadonlyProvider || !tokenId) {
      setGrowthHandle(undefined);
      setLogs(undefined);
      setActivityLogs(undefined);
      return;
    }
    const contract = new ethers.Contract(plantsRef.current.address, plantsRef.current.abi, ethersReadonlyProvider);
    const [gh, wl] = await Promise.all([
      contract.getGrowth(tokenId),
      contract.getWaterLogs(tokenId),
    ]);
    setGrowthHandle(gh);
    setLogs(wl);

    // Build activity logs (real data)
    try {
      const act = [] as { type: "water" | "growth" | "milestone" | "mint"; message: string; timestamp: string }[];
      // Water logs from contract (timestamps only)
      if (Array.isArray(wl)) {
        for (const ts of wl as bigint[]) {
          const date = new Date(Number(ts) * 1000);
          act.push({ type: "water", message: "Plant watered", timestamp: date.toLocaleString() });
        }
      }
      // Mint event (fetch once)
      try {
        const filter = (contract as any).filters?.PlantMinted?.(ethersSigner?.address ?? null);
        const events = filter ? await contract.queryFilter(filter, 0, "latest") : [];
        const last = events?.length ? events[events.length - 1] : undefined;
        if (last) {
          const block = await last.getBlock();
          const when = block?.timestamp ? new Date(Number(block.timestamp) * 1000).toLocaleString() : "";
          act.unshift({ type: "mint", message: `Plant #${Number(tokenId)} minted`, timestamp: when });
        }
      } catch {
        // ignore
      }
      setActivityLogs(act.reverse());
    } catch {
      setActivityLogs(undefined);
    }
  }, [ethersReadonlyProvider, tokenId]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  // Detect previously minted plant for current account by scanning events
  useEffect(() => {
    (async () => {
      if (tokenId || !plantsRef.current?.address || !ethersReadonlyProvider || !ethersSigner) return;
      try {
        const contract = new ethers.Contract(plantsRef.current.address, plantsRef.current.abi, ethersReadonlyProvider);
        const filter = (contract as any).filters?.PlantMinted?.(ethersSigner.address);
        const events = filter ? await contract.queryFilter(filter, 0, "latest") : [];
        const last = events?.length ? events[events.length - 1] : undefined;
        if (last && (last as any).args) {
          const mintedTokenId = Number((last as any).args[1]);
          if (Number.isFinite(mintedTokenId)) {
            setTokenId(mintedTokenId);
          }
        }
      } catch {
        // ignore
      }
    })();
  }, [tokenId, ethersReadonlyProvider, ethersSigner]);

  const mint = useCallback(async () => {
    if (!canMint) return;
    try {
      isBusyRef.current = true;
      setIsBusy(true);
      setMessage("Minting...");
      const contract = new ethers.Contract(plants.address!, plants.abi, ethersSigner!);
      const rarity = 3; // default
      const tx = await contract.mintPlant(rarity);
      setMessage(`Wait for tx: ${tx.hash}`);
      const receipt = await tx.wait();
      const ev = receipt?.logs?.find(() => true);
      // Fetch next tokenId by owner balance
      const balance = await contract.balanceOf(ethersSigner!.address);
      const id = Number(balance); // simplistic: last minted id equals balance for single-owner demo
      setTokenId(id);
      setMessage("Mint completed");
      await refresh();
    } catch (e) {
      setMessage("Mint failed");
    } finally {
      isBusyRef.current = false;
      setIsBusy(false);
    }
  }, [canMint, ethersSigner, plants.address, plants.abi, refresh]);

  const water = useCallback(async (amount: number) => {
    if (!canWater || !tokenId) return;
    try {
      isBusyRef.current = true;
      setIsBusy(true);
      setMessage("Encrypting input...");
      const input = instance!.createEncryptedInput(plants.address!, ethersSigner!.address);
      input.add32(amount);
      const enc = await input.encrypt();
      setMessage("Calling water...");
      const contract = new ethers.Contract(plants.address!, plants.abi, ethersSigner!);
      const tx = await contract.water(tokenId, enc.handles[0], enc.inputProof);
      setMessage(`Wait for tx: ${tx.hash}`);
      await tx.wait();
      setMessage("Water completed");
      await refresh();
    } catch (e) {
      setMessage("Water failed");
    } finally {
      isBusyRef.current = false;
      setIsBusy(false);
    }
  }, [canWater, tokenId, instance, ethersSigner, plants.address, plants.abi, refresh]);

  const decryptGrowth = useCallback(async () => {
    if (!canDecrypt || !growthHandle) return;
    if (growthHandle === clearGrowthRef.current?.handle) return;
    try {
      isDecryptingRef.current = true;
      setIsDecrypting(true);
      setMessage("Build decryption signature...");
      const sig = await FhevmDecryptionSignature.loadOrSign(
        instance!,
        [plants.address as `0x${string}`],
        ethersSigner!,
        fhevmDecryptionSignatureStorage
      );
      if (!sig) {
        setMessage("Unable to build signature");
        return;
      }
      setMessage("userDecrypt...");
      const res = await instance!.userDecrypt(
        [{ handle: growthHandle, contractAddress: plants.address! }],
        sig.privateKey,
        sig.publicKey,
        sig.signature,
        sig.contractAddresses,
        sig.userAddress,
        sig.startTimestamp,
        sig.durationDays
      );
      setClearGrowth({ handle: growthHandle, clear: res[growthHandle] });
      clearGrowthRef.current = { handle: growthHandle, clear: res[growthHandle] };
      setMessage("Decrypted");
    } catch (e) {
      setMessage("Decrypt failed");
    } finally {
      isDecryptingRef.current = false;
      setIsDecrypting(false);
    }
  }, [canDecrypt, growthHandle, instance, ethersSigner, plants.address, fhevmDecryptionSignatureStorage]);

  return {
    contractAddress: plants.address,
    isDeployed,
    canMint,
    canWater,
    canWaterTen,
    canLevelUp,
    canDecrypt,
    mint,
    water,
    async waterTen() {
      if (!canWaterTen || !tokenId) return;
      try {
        isBusyRef.current = true;
        setIsBusy(true);
        setMessage("Calling waterTen...");
        const contract = new ethers.Contract(plants.address!, plants.abi, ethersSigner!);
        const tx = await contract.waterTen(tokenId, { value: ethers.parseEther("0.001") });
        setMessage(`Wait for tx: ${tx.hash}`);
        await tx.wait();
        setMessage("WaterTen completed");
        await refresh();
      } catch (e) {
        setMessage("WaterTen failed");
      } finally {
        isBusyRef.current = false;
        setIsBusy(false);
      }
    },
    async levelUp() {
      if (!canLevelUp || !tokenId) return;
      try {
        isBusyRef.current = true;
        setIsBusy(true);
        setMessage("Calling levelUp...");
        const contract = new ethers.Contract(plants.address!, plants.abi, ethersSigner!);
        const tx = await contract.levelUp(tokenId, { value: ethers.parseEther("0.002") });
        setMessage(`Wait for tx: ${tx.hash}`);
        await tx.wait();
        setMessage("LevelUp completed");
        await refresh();
      } catch (e) {
        setMessage("LevelUp failed");
      } finally {
        isBusyRef.current = false;
        setIsBusy(false);
      }
    },
    decryptGrowth,
    tokenId,
    growthHandle,
    clearGrowth: clearGrowth?.clear,
    logs,
    activityLogs,
    message,
  };
};


