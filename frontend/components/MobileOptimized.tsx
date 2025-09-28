"use client";

import { ReactNode } from 'react';

interface MobileOptimizedProps {
  children: ReactNode;
  className?: string;
}

export function MobileOptimized({ children, className = '' }: MobileOptimizedProps) {
  return (
    <div className={`
      px-4 sm:px-6 lg:px-8 
      py-4 sm:py-6 lg:py-8
      max-w-7xl mx-auto
      ${className}
    `}>
      {children}
    </div>
  );
}
