"use client";

import { Activity, Droplets, Calendar, TrendingUp } from 'lucide-react';

interface StatsPanelProps {
  growth?: string | number | bigint | boolean;
  totalWaterings?: number;
  daysActive?: number;
  growthRate?: string | number | bigint | boolean;
}

export function StatsPanel({ 
  growth = 0, 
  totalWaterings = 0, 
  daysActive = 0, 
  growthRate = 0 
}: StatsPanelProps) {
  // Convert growth values to numbers for display
  const growthNum = typeof growth === 'bigint' ? Number(growth) : 
                   typeof growth === 'string' ? parseInt(growth) || 0 :
                   typeof growth === 'boolean' ? (growth ? 1 : 0) :
                   growth || 0;
  
  const growthRateNum = typeof growthRate === 'bigint' ? Number(growthRate) : 
                       typeof growthRate === 'string' ? parseFloat(growthRate) || 0 :
                       typeof growthRate === 'boolean' ? (growthRate ? 1 : 0) :
                       growthRate || 0;
  const stats = [
    {
      label: 'Current Growth',
      value: growthNum,
      icon: TrendingUp,
      color: 'text-green-600',
      bgColor: 'bg-green-100',
    },
    {
      label: 'Total Waterings',
      value: totalWaterings,
      icon: Droplets,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100',
    },
    {
      label: 'Days Active',
      value: daysActive,
      icon: Calendar,
      color: 'text-purple-600',
      bgColor: 'bg-purple-100',
    },
    {
      label: 'Growth Rate',
      value: `${growthRateNum.toFixed(1)}/day`,
      icon: Activity,
      color: 'text-orange-600',
      bgColor: 'bg-orange-100',
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((stat, index) => (
        <div key={index} className="card">
          <div className="flex items-center">
            <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${stat.bgColor}`}>
              <stat.icon className={`h-6 w-6 ${stat.color}`} />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">{stat.label}</p>
              <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
