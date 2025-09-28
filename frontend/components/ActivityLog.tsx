"use client";

import { Droplets, Sprout, Award, Clock } from 'lucide-react';

interface ActivityLogProps {
  logs?: Array<{
    type: 'water' | 'growth' | 'milestone' | 'mint';
    message: string;
    timestamp: string;
  }>;
}

export function ActivityLog({ logs = [] }: ActivityLogProps) {
  const getIcon = (type: string) => {
    switch (type) {
      case 'water':
        return <Droplets className="h-4 w-4 text-blue-500" />;
      case 'growth':
        return <Sprout className="h-4 w-4 text-green-500" />;
      case 'milestone':
        return <Award className="h-4 w-4 text-yellow-500" />;
      case 'mint':
        return <Sprout className="h-4 w-4 text-emerald-500" />;
      default:
        return <Clock className="h-4 w-4 text-gray-500" />;
    }
  };

  const getBgColor = (type: string) => {
    switch (type) {
      case 'water':
        return 'bg-blue-50 border-blue-200';
      case 'growth':
        return 'bg-green-50 border-green-200';
      case 'milestone':
        return 'bg-yellow-50 border-yellow-200';
      case 'mint':
        return 'bg-emerald-50 border-emerald-200';
      default:
        return 'bg-gray-50 border-gray-200';
    }
  };

  if (logs.length === 0) {
    return (
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Activity Log</h3>
        <div className="text-center py-8">
          <Clock className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500">No activity yet</p>
          <p className="text-sm text-gray-400 mt-1">Start watering your plant to see activity</p>
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Activity Log</h3>
      <div className="space-y-3 max-h-64 overflow-y-auto">
        {logs.map((log, index) => (
          <div 
            key={index} 
            className={`flex items-start space-x-3 p-3 rounded-lg border ${getBgColor(log.type)}`}
          >
            <div className="flex-shrink-0 mt-0.5">
              {getIcon(log.type)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm text-gray-900">{log.message}</p>
              <p className="text-xs text-gray-500 mt-1">{log.timestamp}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
