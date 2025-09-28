"use client";

import { useState } from 'react';
import { Droplets, TrendingUp, Calendar, Sparkles } from 'lucide-react';
import { getPlantStage, getProgressPercentage, cn } from '@/lib/utils';

interface PlantCardProps {
  tokenId?: string | number;
  growth?: string | number | bigint | boolean;
  canWater: boolean;
  onWater: () => void;
  isWatering?: boolean;
}

export function PlantCard({ tokenId, growth = 0, canWater, onWater, isWatering }: PlantCardProps) {
  const [isAnimating, setIsAnimating] = useState(false);
  const plantStage = getPlantStage(growth);
  const progressPercentage = getProgressPercentage(growth);

  const handleWater = () => {
    setIsAnimating(true);
    onWater();
    setTimeout(() => setIsAnimating(false), 1000);
  };

  return (
    <div className="card max-w-md mx-auto">
      {/* Plant Display */}
      <div className="text-center mb-6">
        <div className="relative inline-block">
          <div 
            className={cn(
              plantStage.className,
              isAnimating && "animate-grow",
              "transition-all duration-500"
            )}
          >
            {plantStage.emoji}
          </div>
          {isWatering && (
            <div className="absolute -top-2 -right-2 text-blue-500 animate-bounce">
              💧
            </div>
          )}
        </div>
        
        <h3 className="text-2xl font-bold text-gray-900 mt-4">
          {plantStage.name}
        </h3>
        <p className="text-gray-600 text-sm mt-1">
          {plantStage.description}
        </p>
      </div>

      {/* Growth Progress */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-gray-700 flex items-center">
            <TrendingUp className="h-4 w-4 mr-1" />
            Growth Level
          </span>
          <span className="text-sm font-bold text-primary-600">
            {growth}
          </span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
          <div 
            className="h-full bg-gradient-to-r from-primary-400 to-primary-600 rounded-full transition-all duration-500 ease-out"
            style={{ width: `${progressPercentage}%` }}
          ></div>
        </div>
        <div className="text-xs text-gray-500 mt-1 text-center">
          {progressPercentage.toFixed(1)}% to next stage
        </div>
      </div>

      {/* Plant Info */}
      {tokenId && (
        <div className="bg-gray-50 rounded-xl p-4 mb-6">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600 flex items-center">
              <Sparkles className="h-4 w-4 mr-1" />
              Token ID
            </span>
            <span className="text-sm font-mono font-medium text-gray-900">
              #{tokenId}
            </span>
          </div>
        </div>
      )}

      {/* Water Button */}
      <button
        onClick={handleWater}
        disabled={!canWater || isWatering}
        className={cn(
          "w-full btn-primary flex items-center justify-center space-x-2",
          isWatering && "animate-pulse"
        )}
      >
        <Droplets className={cn("h-5 w-5", isWatering && "animate-bounce")} />
        <span>
          {isWatering ? 'Watering...' : 'Water Plant (+1)'}
        </span>
      </button>

      {!canWater && !isWatering && (
        <p className="text-xs text-gray-500 text-center mt-2">
          Plant needs time to absorb water
        </p>
      )}
    </div>
  );
}
