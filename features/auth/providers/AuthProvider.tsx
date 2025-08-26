"use client";

import React, { useCallback, useEffect, useState } from "react";
import CryptoJS from "crypto-js";
import { AuthContext } from "@/features/auth/context/AuthContext";
import { getBaseApiCSR } from "@/features/auth/lib/getBaseApiCSR";
import {getAuthDataService, refreshTokenService} from "@/features/auth/services/authServices";
import {
  AuthData,
} from "@/features/auth/types/authTypes";
import {
  signViewAsRole,
  verifyViewAsRole,
} from "@/features/auth/lib/viewAsRole";
import {
  clearAccessToken,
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
        setAuthData((prev) => ({ ...prev, viewAsRole: null }));
        return;
      }
      
      if (!secret) return;
      
      const signedValue = signViewAsRole(role, secret);
      setSignedViewAsRole(signedValue);
      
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
      const storedSignedRole = getSignedViewAsRole();
      
      if (storedSignedRole) {
        try {
          const parsed = JSON.parse(storedSignedRole) as {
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
          console.warn("Error parsing signed role.")
          clearSignedViewAsRole();
        }
      } else {
        const signedRole = signViewAsRole(viewAsRole, derivedSecret);
        setSignedViewAsRole(signedRole);
      }
      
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
  
  /**
   * Initialize on mount
   */
  useEffect(() => {
    const baseApi = getBaseApiCSR();
    fetch(`${baseApi}/csrf/`, {
      method: "GET",
      credentials: "include"
    });
  }, []);
  
  useEffect(() => {
    (async () => {
      // Check if refresh cookie exists
      const hasRefresh = document.cookie.includes("refresh=");
      if (!hasRefresh) {
        console.log("No refresh cookie found → skipping refresh");
        return;
      }
      
      try {
        // Request access token
        const response = await refreshTokenService();
        const access = response.data.access;
        
        if (!access) {
          console.log("Refresh returned no access → skipping");
          return;
        }
        
        updateAccessToken(access);
        
        await fetchAuthData();
      } catch (err) {
        console.error("Failed to refresh token on mount", err);
        clearAuthData();
      }
    })();
  }, [fetchAuthData, updateAccessToken, clearAuthData]);
  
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
