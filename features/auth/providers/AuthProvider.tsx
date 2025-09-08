"use client";

import React, { useCallback } from "react";
import { useQueryClient, useQuery } from "@tanstack/react-query";
import CryptoJS from "crypto-js";
import { AuthContext } from "@/features/auth/context/AuthContext";
import { AuthData } from "@/features/auth/types/authTypes";
import { User } from "@/features/users/lib/types/userTypes";
import {
  signViewAsRole,
  verifyViewAsRole
} from "@/features/auth/lib/viewAsRole";
import {
  setSignedViewAsRole,
  clearSignedViewAsRole,
} from "@/features/auth/stores/viewAsRoleStore";
import {
  clearAccessToken,
  getCookieAccessToken
} from "@/features/auth/stores/tokenStore";
import { getCurrentUserService } from "@/features/users/services/userServices";

const initialAuthState: AuthData = {
  isAuthenticated: false,
  userId: null,
  organizationId: null,
  role: null,
  permissions: [],
  viewAsRole: null,
};

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const queryClient = useQueryClient();
  
  const { data: userData } = useQuery<User>({
    queryKey: ['user'],
    queryFn: getCurrentUserService,
    staleTime: 5 * 60 * 1000,
    enabled: !!getCookieAccessToken(),
  });
  
  let authData = initialAuthState;
  if (userData) {
    const derivedSecret = CryptoJS.SHA256(`${userData.id}-${userData.role}`).toString();
    
    let viewAsRole = userData.role;
    const storedSignedRole = sessionStorage.getItem("viewAsRole");
    if (storedSignedRole) {
      const parsed = JSON.parse(storedSignedRole);
      if (verifyViewAsRole(parsed.role, parsed.signature, derivedSecret)) {
        viewAsRole = parsed.role;
      }
    }
    
    authData = {
      isAuthenticated: true,
      userId: userData.id || null,
      organizationId: userData.organizationId || null,
      role: userData.role || null,
      permissions: userData.permissions || [],
      viewAsRole,
    };
  }
  
  const secret = authData.isAuthenticated
    ? CryptoJS.SHA256(`${authData.userId}-${authData.role}`).toString()
    : "";
  
  const clearAuthData = useCallback(() => {
    queryClient.setQueryData(['user'], undefined);
    queryClient.invalidateQueries({ queryKey: ['user'] });
    clearAccessToken();
    clearSignedViewAsRole();
  }, [queryClient]);
  
  const switchViewAsRole = useCallback(
    (newRole: string) => {
      if (!secret) return;
      const signedValue = signViewAsRole(newRole, secret);
      setSignedViewAsRole(signedValue);
      
      // Update the cache directly to trigger a re-render
      queryClient.setQueryData<User>(['user'], (oldData) => {
        if (!oldData) return oldData;
        return { ...oldData, viewAsRole: newRole } as User;
      });
    },
    [secret, queryClient]
  );
  
  const providers = {
    ...authData,
    clearAuthData,
    switchViewAsRole,
  };
  
  return (
    <AuthContext.Provider value={providers}>{children}</AuthContext.Provider>
  );
};