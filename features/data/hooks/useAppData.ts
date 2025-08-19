"use client";

import { useContext } from 'react';
import { DataContext } from "@/features/data/context/DataContext";

// Hook for context
export function useAppData() {
  const context = useContext(DataContext);
  
  if (!context) {
    throw new Error('useAppData must be used within a DataProvider');
  }
  
  return context;
}
