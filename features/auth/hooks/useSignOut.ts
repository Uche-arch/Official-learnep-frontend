"use client";

import Cookies from "js-cookie";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";
import { ROUTES } from "@/lib/constants/routes";
import { useAuthStore } from "@/features/auth/stores/authStore";
import { useAuthData } from "@/features/auth/hooks/useAuthData";
import { blacklistService } from "@/features/auth/services/authServices";

export default function useSignOut() {
  const router = useRouter();
  
  const { clearAuthData } = useAuthData();
  
  return async () => {
    try {
      // Call API service to "blacklist" token
      await blacklistService();
      
      // Clean up all local state data in memory
      clearAuthData();
      
      // Explicitly remove the access cookie
      Cookies.remove('access', { path: '/' });
      
      useAuthStore.getState().setAuthenticated(false);
    } catch (error) {
      toast.error("Failed to sign out.");
      console.error("Sign out error:", error);
    } finally {
      router.push(ROUTES.AUTH.SIGNIN);
    }
  };
};