"use client";

import React, { useCallback } from "react";
import { useQueryClient, useQuery } from "@tanstack/react-query";
import CryptoJS from "crypto-js";
import { AuthContext } from "@/features/auth/context/AuthContext";
import { AuthData } from "@/features/auth/types/authTypes";
import { User } from "@/features/users/lib/types/userTypes";
import { Organization } from "@/features/organization/lib/types/organizationTypes";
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
import { getCurrentOrganizationService } from "@/features/organization/services/organizationServices";

const initialAuthState: AuthData = {
  isAuthenticated: false,
  viewAsRole: null,
};

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const queryClient = useQueryClient();
  
  const { data: user, isFetched: isUserFetched } = useQuery<User>({
    queryKey: ['user'],
    queryFn: getCurrentUserService,
    staleTime: 5 * 60 * 1000,
    enabled: !!getCookieAccessToken(),
  });
  
  const { data: organization, isFetched: isOrganizationFetched } = useQuery<Organization>({
    queryKey: ['organization'],
    queryFn: getCurrentOrganizationService,
    staleTime: 5 * 60 * 1000,
    enabled: !!getCookieAccessToken(),
  });
  
  let authData = initialAuthState;
  if (user) {
    const derivedSecret = CryptoJS.SHA256(`${user.id}-${user.role}`).toString();
    
    let viewAsRole = user.role;
    const storedSignedRole = sessionStorage.getItem("viewAsRole");
    if (storedSignedRole) {
      const parsed = JSON.parse(storedSignedRole);
      if (verifyViewAsRole(parsed.role, parsed.signature, derivedSecret)) {
        viewAsRole = parsed.role;
      }
    }
    
    authData = {
      isAuthenticated: true,
      viewAsRole,
    };
  }
  
  const secret = user
    ? CryptoJS.SHA256(`${user.id}-${user.role}`).toString()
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
    user,
    isUserFetched,
    organization,
    isOrganizationFetched,
    clearAuthData,
    switchViewAsRole,
  };
  
  return (
    <AuthContext.Provider value={providers}>{children}</AuthContext.Provider>
  );
};