"use client";

import { useEffect } from "react";
import Cookies from "js-cookie";
import { useAuthStore } from "@/features/auth/stores/authStore";
import { refreshTokenServiceCSR } from "@/features/auth/services/authServices";
import { setAccessToken, clearAccessToken } from "@/features/auth/stores/tokenStore";

export function useInitializeAuth() {
  const { setAuthenticated } = useAuthStore();
  
  useEffect(() => {
    const initAuth = async () => {
      let access = Cookies.get("access");
      
      if (!access) {
        try {
          await refreshTokenServiceCSR();
          access = Cookies.get("access");
          
          if (access) {
            setAccessToken(access);
            setAuthenticated(true);
            return;
          }
        } catch {
          clearAccessToken();
          setAuthenticated(false);
          return;
        }
      }
      setAccessToken(access);
      setAuthenticated(true);
    };
    
    initAuth();
  }, [setAuthenticated]);
}
