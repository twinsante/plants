import type { ethers } from "ethers";

export type FhevmInstanceConfigPublicKey = { id: number; data: string };
export type FhevmInstanceConfigPublicParams = { [k: string]: unknown } | null;

export type FhevmInstance = {
  createEncryptedInput: (
    contractAddress: string,
    userAddress: string
  ) => {
    add32: (v: number | bigint) => void;
    addBool: (v: boolean) => void;
    addAddress: (v: string) => void;
    encrypt: () => Promise<{ handles: string[]; inputProof: string }>;
  };
  userDecrypt: (
    items: { handle: string; contractAddress: string }[],
    privateKey: string,
    publicKey: string,
    signature: string,
    contractAddresses: `0x${string}`[],
    userAddress: `0x${string}`,
    startTimestamp: number,
    durationDays: number
  ) => Promise<Record<string, string | bigint | boolean>>;
  generateKeypair: () => { publicKey: string; privateKey: string };
  getPublicKey: () => unknown | null;
  getPublicParams: (bits: number) => unknown | null;
};

export type EIP712Type = {
  domain: Record<string, unknown>;
  primaryType: string;
  message: Record<string, unknown>;
  types: Record<string, unknown>;
};

export type FhevmDecryptionSignatureType = {
  publicKey: string;
  privateKey: string;
  signature: string;
  startTimestamp: number;
  durationDays: number;
  userAddress: `0x${string}`;
  contractAddresses: `0x${string}`[];
  eip712: EIP712Type;
};


