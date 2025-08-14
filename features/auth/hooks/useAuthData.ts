"use client";

import { useContext } from "react";
import { AuthContext } from "@/features/auth/context/AuthContext";

// Hook for context
export function useAuthData() {
  const context = useContext(AuthContext);
  
  if (!context) {
    throw new Error('useAuth must be used within a AuthProvider');
  }
  
  return { context };
}
