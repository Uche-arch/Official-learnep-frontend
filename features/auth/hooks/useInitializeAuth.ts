"use client";

import { useEffect } from "react";
import Cookies from "js-cookie";
import { useAuthStore } from "@/features/auth/stores/authStore";

export function useInitializeAuth() {
  const { setAuthenticated } = useAuthStore();
  
  useEffect(() => {
    const hasCookie = !!Cookies.get("access");
    if (!hasCookie) {
      setAuthenticated(false);
      return;
    }
    
    setAuthenticated(true);
    return;
  }, [setAuthenticated]);
}
