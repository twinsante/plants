import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getPlantStage(growth: string | number | bigint | boolean): {
  stage: string;
  emoji: string;
  name: string;
  description: string;
  className: string;
} {
  // Convert growth to number for comparison
  const growthNum = typeof growth === 'bigint' ? Number(growth) : 
                   typeof growth === 'string' ? parseInt(growth) || 0 :
                   typeof growth === 'boolean' ? (growth ? 1 : 0) :
                   growth || 0;
  if (growthNum === 0) {
    return {
      stage: 'seed',
      emoji: '🌱',
      name: 'Seed',
      description: 'A tiny seed waiting to sprout',
      className: 'plant-stage-seed'
    };
  } else if (growthNum <= 5) {
    return {
      stage: 'sprout',
      emoji: '🌱',
      name: 'Sprout',
      description: 'First signs of life emerging',
      className: 'plant-stage-sprout'
    };
  } else if (growthNum <= 15) {
    return {
      stage: 'growing',
      emoji: '🌿',
      name: 'Young Plant',
      description: 'Growing strong with healthy leaves',
      className: 'plant-stage-growing'
    };
  } else if (growthNum <= 30) {
    return {
      stage: 'mature',
      emoji: '🌳',
      name: 'Mature Plant',
      description: 'A fully grown healthy plant',
      className: 'plant-stage-mature'
    };
  } else {
    return {
      stage: 'flowering',
      emoji: '🌸',
      name: 'Flowering Plant',
      description: 'Beautiful flowers in full bloom',
      className: 'plant-stage-flowering'
    };
  }
}

export function formatAddress(address: string): string {
  if (!address) return '';
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

export function getProgressPercentage(growth: string | number | bigint | boolean): number {
  // Convert growth to number for calculation
  const growthNum = typeof growth === 'bigint' ? Number(growth) : 
                   typeof growth === 'string' ? parseInt(growth) || 0 :
                   typeof growth === 'boolean' ? (growth ? 1 : 0) :
                   growth || 0;
  const maxGrowth = 50; // Assume max growth for progress bar
  return Math.min((growthNum / maxGrowth) * 100, 100);
}
