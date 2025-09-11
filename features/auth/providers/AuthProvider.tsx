"use client";

import React, {useCallback, useEffect} from "react";
import {useQuery, useQueryClient} from "@tanstack/react-query";
import CryptoJS from "crypto-js";
import {AuthContext} from "@/features/auth/context/AuthContext";
import {AuthData} from "@/features/auth/types/authTypes";
import {User} from "@/features/users/lib/types/userTypes";
import {Role} from "@/features/roles/lib/types/roleTypes";
import {Organization} from "@/features/organization/lib/types/organizationTypes";
import {signViewAsRole, verifyViewAsRole} from "@/features/auth/lib/viewAsRole";
import {clearSignedViewAsRole, setSignedViewAsRole,} from "@/features/auth/stores/viewAsRoleStore";
import {clearAccessToken, getCookieAccessToken} from "@/features/auth/stores/tokenStore";
import {getCurrentUserService} from "@/features/users/services/userServices";
import {getCurrentOrganizationService} from "@/features/organization/services/organizationServices";
import {getAllRolesService} from "@/features/roles/services/roleServices";
import {useRoleStore} from "@/features/roles/stores/roleStore";
import {useUserStore} from "@/features/users/stores/userStore";

const initialAuthState: AuthData = {
  isAuthenticated: false,
  viewAsRole: null,
};

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const queryClient = useQueryClient();
  const { createOrUpdateRoles, loadAllRoles } = useRoleStore();
  const { currentUser, setCurrentUser } = useUserStore();
  
  const { data: user, isFetched: isUserFetched, isSuccess: isUserSuccess } = useQuery<User>({
    queryKey: ['user'],
    queryFn: getCurrentUserService,
    staleTime: 15 * 60 * 1000,
    enabled: !!getCookieAccessToken(),
    initialData: () => currentUser ?? undefined,
  });
  
  const { data: organization, isFetched: isOrganizationFetched } = useQuery<Organization>({
    queryKey: ['organization'],
    queryFn: getCurrentOrganizationService,
    staleTime: 15 * 60 * 1000,
    enabled: !!getCookieAccessToken(),
  });
  
  const { data: roles, isFetched: isRolesFetched, isSuccess: isRoleSuccess } = useQuery<Role[]>({
    queryKey: ['roles'],
    queryFn: getAllRolesService,
    staleTime: 15 * 60 * 1000,
    enabled: !!getCookieAccessToken(),
    initialData: () => {
      const local = loadAllRoles();
      return local.length > 0 ? local : undefined;
    },
  });
  
  useEffect(() => {
    if (isRoleSuccess && roles) {
      createOrUpdateRoles(roles);
    }
    
    if (isUserSuccess && user) {
      setCurrentUser(user);
    }
  }, [isRoleSuccess, roles, createOrUpdateRoles, isUserSuccess, user, setCurrentUser]);
  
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
    roles: roles ?? [],
    isRolesFetched,
    clearAuthData,
    switchViewAsRole,
  };
  
  return (
    <AuthContext.Provider value={providers}>{children}</AuthContext.Provider>
  );
};