"use client";

import { useRouter } from "next/navigation";
import { useCallback } from "react";
import { toast } from "react-toastify";
import { ROUTES } from "@/lib/constants/routes";
import { useAuthData } from "@/features/auth/hooks/useAuthData";
import { AuthError, signInService } from "@/features/auth/services/authServices";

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
        const response = await signInService({ username, password });
        
        if (response.status === 200) {
          router.push(ROUTES.DASHBOARD.HOME);
          toast.success(response.data.message);
        } else {
          toast.error(response.data.message);
          return;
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
