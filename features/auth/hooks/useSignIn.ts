"use client";

import { useRouter } from "next/navigation";
import { useCallback } from "react";
import { toast } from "react-toastify";
import { ROUTES } from "@/lib/constants/routes";
import { useAuthData } from "@/features/auth/hooks/useAuthData";
import { signViewAsRole } from "@/features/auth/lib/viewAsRole";
import { setAccessToken } from "@/features/auth/stores/tokenStore";
import { setSignedViewAsRole } from "@/features/auth/stores/viewAsRoleStore";
import { AuthError, signInService } from "@/features/auth/services/authServices";
import decodeToken from "@/features/auth/lib/decodeToken";
import CryptoJS from "crypto-js";

type SignInPayload = {
  username: string; // username or email
  password: string;
};

export default function useSignIn() {
  const router = useRouter();
  
  const { fetchAuthData, clearAuthData } = useAuthData();
  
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
          const access = response.data.access;
          
          if (!access) {
            toast.error("Login succeeded but no access token received.");
            return;
          }
          
          // Store token in memory
          setAccessToken(access);
          
          // Decode token
          const decoded = decodeToken(access);
          if (!decoded) {
            toast.error("Invalid access token received.");
            return;
          }
          
          // ---- ROLE SETUP ----
          // Get the actual role from backend (decoded token)
          const serverRole = decoded.role;
          const userId = decoded.userId;
          
          // Sign it so it can’t be spoofed in sessionStorage
          const secret = CryptoJS.SHA256(`${userId}-${serverRole}`).toString();
          const signedRole = signViewAsRole(serverRole, secret);
          setSignedViewAsRole(signedRole);
          
          // Sync auth data
          fetchAuthData();
          
          router.push(ROUTES.DASHBOARD.HOME);
          toast.success("Login successful!");
        } else {
          toast.error("Login failed. Please check your credentials.");
          return;
        }
      } catch (error) {
        showErrorMessage(error);
        clearAuthData();
      }
    },
    [clearAuthData, fetchAuthData, router, showErrorMessage]
  );
  
  return { signIn };
};
