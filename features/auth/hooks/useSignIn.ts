"use client";

import { useRouter } from "next/navigation";
import { useCallback } from "react";
import { toast } from "react-toastify";
import { ROUTES } from "@/lib/constants/routes";
import { useAuthStore } from "@/features/auth/stores/authStore";
import { useAuthData } from "@/features/auth/hooks/useAuthData";
import { AuthError, signInService } from "@/features/auth/services/authServices";
import { getEffectiveViewAsRole, setSignedViewAsToken } from "@/features/auth/stores/viewAsRoleStore";

type SignInPayload = {
  username: string; // username or email
  password: string;
};

export default function useSignIn() {
  const router = useRouter();
  const { setViewAsRole, clearAuthData } = useAuthData();
  
  // Handle error messages
  const showErrorMessage = useCallback((error: unknown) => {
    if (error instanceof AuthError) {
      const errorMessage = error.responseData?.message || "Unsuccessful login";
      console.error("Login failed:", error.message);
      toast.error(errorMessage);
    } else {
      console.error("An unexpected error occurred:", error);
      toast.error("An unexpected error occurred. Please try again.");
    }
  }, []);
  
  // Handle sign in
  const signIn = useCallback(
    async ({ username, password }: SignInPayload) => {
      try {
        const response = await signInService({ username, password });
        
        if (response.status === 200) {
          // Mark user as authenticated
          useAuthStore.getState().setAuthenticated(true);
          
          // Redirect
          router.push(ROUTES.DASHBOARD.HOME);
          
          // Success toast
          toast.success(response.data.message);
        }
      } catch (error) {
        showErrorMessage(error);
        clearAuthData();
      }
    },
    [clearAuthData, router, showErrorMessage]
  );
  
  return { signIn };
}
