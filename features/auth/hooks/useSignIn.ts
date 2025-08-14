"use client";

import { useRouter } from "next/navigation";
import { useCallback } from "react";
import { ROUTES } from "@/lib/constants/routes";
import { useAuthData } from "@/features/auth/hooks/useAuthData";
import { setAccessToken } from "@/features/auth/stores/tokenStore";
import { AuthError, signInService } from "@/features/auth/services/authServices";
import {toast} from "react-toastify";

type SignInPayload = {
  username: string; // username or email
  password: string;
};

export default function useSignIn() {
  const router = useRouter();
  
  const { clearAuthData } = useAuthData();
  
  // Handle error messages using toast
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
        const response = await signInService({ username, password }); // username or email
        
        if (response.status === 200) {
          // Store access token in memory
          const access = response.data.access;
          
          if (!access) {
            toast.error("Login succeeded but no access token received.");
            return;
          }
          
          if (access) setAccessToken(access);
          
          router.push(ROUTES.DASHBOARD.HOME);
          toast.success("Login successful!");
        } else {
          // Unexpected status
          toast.error("Login failed. Please check your credentials.");
        }
      } catch (error) {
        showErrorMessage(error);
        clearAuthData();
      }
    },
    [clearAuthData, router, showErrorMessage]
  );
  
  return { signIn };
};
