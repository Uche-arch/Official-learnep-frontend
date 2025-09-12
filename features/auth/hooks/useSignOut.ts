"use client";

import { toast } from "react-toastify";
import { useRouter } from "next/navigation";
import { ROUTES } from "@/lib/constants/routes";
import { useQueryClient } from "@tanstack/react-query";
import { useAuthData } from "@/features/auth/hooks/useAuthData";
import { blacklistService } from "@/features/auth/services/authServices";
import Cookies from "js-cookie";

export default function useSignOut() {
  const queryClient = useQueryClient();
  const router = useRouter();
  
  const { clearAuthData } = useAuthData();
  
  return async () => {
    try {
      // Call API service to "blacklist" token
      await blacklistService();
      
      // Clean up all local state data in memory
      clearAuthData();
      
      // Clear out anything in local and session storage
      localStorage.clear();
      sessionStorage.clear();
      
      // Explicitly remove the access cookie
      Cookies.remove('access', { path: '/' });
      
      // Clear cached queries
      queryClient.removeQueries({ queryKey: ['user'], exact: true });
    } catch (error) {
      toast.error("Failed to sign out.");
      console.error("Sign out error:", error);
    } finally {
      router.push(ROUTES.AUTH.SIGNIN);
    }
  };
};