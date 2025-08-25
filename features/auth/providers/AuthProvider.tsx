"use client";

import React, { useCallback, useEffect, useState } from "react";
import CryptoJS from "crypto-js";
import { axiosInstance } from "@/features/auth/lib/axiosInstance";
import { AuthContext } from "@/features/auth/context/AuthContext";
import { getBaseApiCSR } from "@/features/auth/lib/getBaseApiCSR";
import { getAuthDataService } from "@/features/auth/services/authServices";
import {
  AuthData,
  UserAuthData,
} from "@/features/auth/types/authTypes";
import {
  signViewAsRole,
  verifyViewAsRole,
} from "@/features/auth/lib/viewAsRole";
import {
  clearAccessToken,
  getAccessToken,
  setAccessToken
} from "@/features/auth/stores/tokenStore";
import {
  clearSignedViewAsRole,
  getSignedViewAsRole,
  setSignedViewAsRole
} from "@/features/auth/stores/viewAsRoleStore";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [secret, setSecret] = useState<string>("");
  const [authData, setAuthData] = useState<AuthData>({
    isAuthenticated: false,
    userId: null,
    organizationId: null,
    role: null,
    permissions: [],
    viewAsRole: null,
  });
  
  /**
   * Update access token (memory)
   */
  const updateAccessToken = useCallback((token: string | null) => {
    if (token) setAccessToken(token);
    else clearAccessToken();
  }, []);
  
  /**
   * Update a signed role (memory + sessionStorage + axios header)
   */
  const updateSignedRole = useCallback(
    (role: string | null) => {
      if (!role) {
        clearSignedViewAsRole();
        delete axiosInstance.defaults.headers.common["x-initial-role"];
        setAuthData((prev) => ({ ...prev, viewAsRole: null }));
        return;
      }
      
      if (!secret) return;
      
      const signedValue = signViewAsRole(role, secret);
      setSignedViewAsRole(signedValue);
      axiosInstance.defaults.headers.common["x-initial-role"] = signedValue;
      
      setAuthData((prev) => ({ ...prev, viewAsRole: role }));
    },
    [secret]
  );

  /**
   * Clear all auth data on logout/session expiry
   */
  const clearAuthData = useCallback(() => {
    setAuthData({
      isAuthenticated: false,
      userId: null,
      organizationId: null,
      role: null,
      permissions: [],
      viewAsRole: null,
    });
    setSecret("");
    clearSignedViewAsRole();
    updateAccessToken(null);
  }, [updateAccessToken]);
  
  /**
   * Initializes from backend and signed storage
   */
  const fetchAuthData = useCallback(async () => {
    try {
      const response = await getAuthDataService();
      const data = response.data;
      
      const serverRole = data.role;
      const userId = data.user_id;
      
      const derivedSecret = CryptoJS.SHA256(`${userId}-${serverRole}`).toString();
      setSecret(derivedSecret);
      
      let viewAsRole = serverRole;
      const storedSigned = getSignedViewAsRole();
      
      if (storedSigned) {
        try {
          const parsed = JSON.parse(storedSigned) as {
            role: string;
            signature: string;
          };
          if (verifyViewAsRole(parsed.role, parsed.signature, derivedSecret)) {
            viewAsRole = parsed.role;
          } else {
            console.warn("Tampering detected! Resetting to server role.");
            clearSignedViewAsRole();
          }
        } catch {
          clearSignedViewAsRole();
        }
      }
      
      const signedValue = signViewAsRole(viewAsRole, derivedSecret);
      setSignedViewAsRole(signedValue);
      axiosInstance.defaults.headers.common["x-initial-role"] = signedValue;
      
      setAuthData({
        isAuthenticated: true,
        userId: data.user_id,
        organizationId: data.organization_id,
        role: data.role,
        permissions: data.permissions || [],
        viewAsRole,
      });
    } catch (err) {
      console.error("Failed to fetch auth data", err);
      clearAuthData();
    }
  }, [clearAuthData]);
  
  /**
   * Switch viewAsRole on frontend and update signed cookie
   */
  const switchViewAsRole = useCallback(
    (newRole: string) => {
      updateSignedRole(newRole);
    },
    [updateSignedRole]
  );
  
  useEffect(() => {
    const baseApi = getBaseApiCSR();
    fetch(`${baseApi}/csrf/`, {
      method: "GET",
      credentials: "include"
    });
  }, []);
  
  /**
   * Initialize on mount
   */
  useEffect(() => {
    const token = getAccessToken();
    if (!token) {
      // No token = skip API call
      return;
    }
    
    const storedSigned = getSignedViewAsRole();
    if (storedSigned) {
      axiosInstance.defaults.headers.common["x-initial-role"] = storedSigned;
    }
    
    fetchAuthData();
  }, [fetchAuthData]);
  
  const providers = {
    ...authData,
    fetchAuthData,
    clearAuthData,
    switchViewAsRole,
    updateAccessToken,
    updateSignedRole,
  }
  
  return (
    <AuthContext.Provider value={providers}>
      {children}
    </AuthContext.Provider>
  );
}
