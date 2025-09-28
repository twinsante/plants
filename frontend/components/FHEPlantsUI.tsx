"use client";

import { useState, useEffect } from "react";
import { useInMemoryStorage } from "@/fhevm/GenericStringStorage";
import { useMetaMaskEthersSigner } from "@/hooks/metamask/useMetaMaskEthersSigner";
import { useFhevm } from "@/fhevm/useFhevm";
import { usePlants } from "@/hooks/usePlants";

import { Header } from "./Header";
import { WelcomeScreen } from "./WelcomeScreen";
import { PlantCard } from "./PlantCard";
import { StatsPanel } from "./StatsPanel";
import { ActivityLog } from "./ActivityLog";
import { Sprout, Eye, AlertCircle, Loader2 } from "lucide-react";

export const FHEPlantsUI = () => {
  const [isWatering, setIsWatering] = useState(false);
  const { storage } = useInMemoryStorage();
  const {
    provider,
    chainId,
    accounts,
    isConnected,
    connect,
    ethersSigner,
    ethersReadonlyProvider,
    sameChain,
    sameSigner,
    initialMockChains,
  } = useMetaMaskEthersSigner();

  const { instance, status, error } = useFhevm({
    provider,
    chainId,
    initialMockChains,
    enabled: true,
  });

  const plants = usePlants({
    instance,
    fhevmDecryptionSignatureStorage: storage,
    chainId,
    ethersSigner,
    ethersReadonlyProvider,
    sameChain,
    sameSigner,
  });

  const handleWater = async () => {
    setIsWatering(true);
    try {
      await plants.water(1);
    } finally {
      setIsWatering(false);
    }
  };

  const activityLogs = plants.activityLogs ?? [];

  if (!isConnected) {
    return (
      <>
        <Header 
          isConnected={false} 
          onConnect={connect}
        />
        <WelcomeScreen onConnect={connect} />
      </>
    );
  }

  return (
    <>
      <Header 
        isConnected={isConnected}
        account={accounts?.[0]}
        chainId={chainId}
        onConnect={connect}
      />
      
      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Status Banner */}
        {(status !== 'ready' || error) && (
          <div className="mb-8">
            <div className={`card ${error ? 'border-red-200 bg-red-50' : 'border-yellow-200 bg-yellow-50'}`}>
              <div className="flex items-center space-x-3">
                {error ? (
                  <AlertCircle className="h-5 w-5 text-red-600" />
                ) : (
                  <Loader2 className="h-5 w-5 text-yellow-600 animate-spin" />
                )}
                <div>
                  <p className={`font-medium ${error ? 'text-red-800' : 'text-yellow-800'}`}>
                    FHEVM Status: {status}
                  </p>
                  {error && (
                    <p className="text-sm text-red-600 mt-1">
                      Error: {error.message}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Main Content */}
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Column - Plant Card */}
          <div className="lg:col-span-1">
            <PlantCard
              tokenId={plants.tokenId}
              growth={plants.clearGrowth}
              canWater={plants.canWater}
              onWater={handleWater}
              isWatering={isWatering}
            />
            
            {/* Plant Actions */}
            <div className="mt-6 space-y-3">
              {!plants.tokenId && (
                <button
                  onClick={plants.mint}
                  disabled={!plants.canMint}
                  className="w-full btn-primary flex items-center justify-center space-x-2"
                >
                  <Sprout className="h-5 w-5" />
                  <span>Mint Your First Plant</span>
                </button>
              )}
              
              {plants.tokenId && plants.growthHandle && (
                <button
                  onClick={plants.decryptGrowth}
                  disabled={!plants.canDecrypt}
                  className="w-full btn-secondary flex items-center justify-center space-x-2"
                >
                  <Eye className="h-5 w-5" />
                  <span>Reveal Growth Level</span>
                </button>
              )}

              {plants.tokenId && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    onClick={() => plants.waterTen()}
                    disabled={!plants.canWaterTen}
                    className="w-full btn-secondary"
                  >
                    Water x10 (0.001 ETH)
                  </button>
                  <button
                    onClick={() => plants.levelUp()}
                    disabled={!plants.canLevelUp}
                    className="w-full btn-secondary"
                  >
                    Level Up (0.002 ETH)
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Right Column - Stats and Activity */}
          <div className="lg:col-span-2 space-y-8">
            {/* Stats Panel */}
            <StatsPanel
              growth={plants.clearGrowth || 0}
              totalWaterings={plants.logs?.length || 0}
              daysActive={1}
              growthRate={plants.clearGrowth || 0}
            />

            {/* Activity Log */}
            <ActivityLog logs={activityLogs} />

            {/* Debug Info (for development) */}
            {process.env.NODE_ENV === 'development' && (
              <div className="card">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Debug Info</h3>
                <div className="space-y-2 text-sm font-mono">
                  <p><span className="text-gray-600">Contract:</span> {plants.contractAddress || 'N/A'}</p>
                  <p><span className="text-gray-600">Growth Handle:</span> {plants.growthHandle || 'N/A'}</p>
                  <p><span className="text-gray-600">Message:</span> {plants.message || 'N/A'}</p>
                  <p><span className="text-gray-600">Logs:</span> {plants.logs ? `${plants.logs.length} entries` : 'N/A'}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </>
  );
};


