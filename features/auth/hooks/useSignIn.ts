"use client";

import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import { ROUTES } from "@/lib/constants/routes";
import {
  AuthError,
  signInService
} from "@/features/auth/services/authServices";
import useAuthData from "@/features/auth/hooks/useAuthData";

// Define the structure of the login payload
type SignInPayload = {
  username: string; // username or email
  password: string;
};

export default function useSignIn() {
  const router = useRouter();
  const [message, setMessage] = useState<string | null>(null);
  
  const { clearAuthData } = useAuthData();
  
  // Handle error messages
  const showErrorMessage = useCallback((error: unknown) => {
    if (error instanceof AuthError) {
      const errorMessage = error.responseData?.message || "Unsuccessful login";
      console.error("Login failed:", error.message);
      setMessage(errorMessage);
    } else {
      console.error("An unexpected error occurred:", error);
      setMessage("An unexpected error occurred. Please try again.");
    }
    
    setTimeout(() => setMessage(null), 3000);
  }, []);
  
  // Handle sign in
  const signIn = useCallback(
    async ({ username, password }: SignInPayload) => {
      try {
        const response = await signInService({ username, password }); // username or email
        
        if (response.status === 200) {
          router.push(ROUTES.DASHBOARD.HOME);
        }
        
        console.log(response.data.message);
      } catch (error) {
        showErrorMessage(error);
        clearAuthData();
      }
    },
    [clearAuthData, router, showErrorMessage]
  );
  
  return { signIn, message };
};
