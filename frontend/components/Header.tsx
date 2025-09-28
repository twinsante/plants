"use client";

import { Leaf, Wallet } from 'lucide-react';
import { formatAddress } from '@/lib/utils';

interface HeaderProps {
  isConnected: boolean;
  account?: string;
  chainId?: number;
  onConnect: () => void;
}

export function Header({ isConnected, account, chainId, onConnect }: HeaderProps) {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/20 bg-white/10 backdrop-blur-md">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <div className="flex items-center space-x-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-600 text-white shadow-lg">
              <Leaf className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">FHE Plants</h1>
              <p className="text-xs text-gray-600">Digital Garden</p>
            </div>
          </div>

          {/* Connection Status */}
          <div className="flex items-center space-x-4">
            {isConnected ? (
              <div className="flex items-center space-x-3">
                <div className="hidden sm:block text-right">
                  <p className="text-sm font-medium text-gray-900">
                    {formatAddress(account || '')}
                  </p>
                  <p className="text-xs text-gray-600">
                    Chain ID: {chainId}
                  </p>
                </div>
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-100 text-green-600">
                  <div className="h-3 w-3 rounded-full bg-green-500 animate-pulse"></div>
                </div>
              </div>
            ) : (
              <button
                onClick={onConnect}
                className="btn-primary flex items-center space-x-2"
              >
                <Wallet className="h-4 w-4" />
                <span>Connect Wallet</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
