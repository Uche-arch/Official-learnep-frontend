"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import CryptoJS from "crypto-js";
import { signViewAsRole, verifyViewAsRole } from "@/features/auth/lib/viewAsRole";
import { setSignedViewAsRole, clearSignedViewAsRole } from "@/features/auth/stores/viewAsRoleStore";
import { clearAccessToken } from "@/features/auth/stores/tokenStore";
import { getCurrentUserService } from "@/features/users/services/userServices";
import { getCurrentOrganizationService } from "@/features/organization/services/organizationServices";
import { getAllRolesService } from "@/features/roles/services/roleServices";
import { useAuthStore } from "@/features/auth/stores/authStore";
import { useRoleStore } from "@/features/roles/stores/roleStore";
import { useUserStore } from "@/features/users/stores/userStore";
import { AuthContext } from "@/features/auth/context/AuthContext";
import { User } from "@/features/users/lib/types/userTypes";
import { Role } from "@/features/roles/lib/types/roleTypes";
import { Organization } from "@/features/organization/lib/types/organizationTypes";
import {useInitializeAuth} from "@/features/auth/hooks/useInitializeAuth";

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const queryClient = useQueryClient();
  const { createOrUpdateRoles, loadAllRoles } = useRoleStore();
  const { currentUser, setCurrentUser } = useUserStore();
  
  useInitializeAuth();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  
  const [viewAsRole, setViewAsRole] = useState<string | null>(null);
  
  // Queries
  const { data: user, isFetched: isUserFetched, isSuccess: isUserSuccess } = useQuery<User>({
    queryKey: ["user"],
    queryFn: getCurrentUserService,
    staleTime: 5 * 60 * 1000,
    enabled: isAuthenticated,
    initialData: () => currentUser ?? undefined,
  });
  
  const { data: organization, isFetched: isOrganizationFetched } = useQuery<Organization>({
    queryKey: ["organization"],
    queryFn: getCurrentOrganizationService,
    staleTime: 5 * 60 * 1000,
    enabled: isAuthenticated,
  });
  
  const { data: roles, isFetched: isRolesFetched, isSuccess: isRoleSuccess } = useQuery<Role[]>({
    queryKey: ["roles"],
    queryFn: getAllRolesService,
    staleTime: 5 * 60 * 1000,
    enabled: isAuthenticated,
    initialData: () => {
      const local = loadAllRoles();
      return local.length > 0 ? local : undefined;
    },
  });
  
  // Sync Zustand stores
  useEffect(() => {
    if (isRoleSuccess && roles) createOrUpdateRoles(roles);
    if (isUserSuccess && user) setCurrentUser(user);
  }, [isRoleSuccess, roles, createOrUpdateRoles, isUserSuccess, user, setCurrentUser]);
  
  // derive secret + initial viewAsRole
  useEffect(() => {
    if (!user) {
      setViewAsRole(null);
      return;
    }
    
    const secret = CryptoJS.SHA256(`${user.id}-${user.role}`).toString();
    let effectiveRole = user.role;
    
    const storedSignedRole = sessionStorage.getItem("viewAsRole");
    if (storedSignedRole) {
      const parsed = JSON.parse(storedSignedRole);
      if (verifyViewAsRole(parsed.role, parsed.signature, secret)) {
        effectiveRole = parsed.role;
      }
    }
    
    setViewAsRole(effectiveRole);
  }, [user]);
  
  const clearAuthData = useCallback(() => {
    // reset queries
    queryClient.removeQueries({ predicate: (query) =>
        ['user', 'organization', 'roles'].includes(query.queryKey[0] as string)
    });
    
    // reset tokens & session
    clearAccessToken();
    clearSignedViewAsRole();
    setViewAsRole(null);
    
    // mark store as signed out
    useAuthStore.getState().setAuthenticated(false);
  }, [queryClient]);
  
  // switch a role with immediate update
  const switchViewAsRole = useCallback(
    (newRole: string) => {
      if (!user) return;
      
      const secret = CryptoJS.SHA256(`${user.id}-${user.role}`).toString();
      const signedValue = signViewAsRole(newRole, secret);
      setSignedViewAsRole(signedValue);
      
      setViewAsRole(newRole);
    },
    [user]
  );
  
  const providers = {
    isAuthenticated,
    user,
    isUserFetched,
    organization,
    isOrganizationFetched,
    roles: roles ?? [],
    isRolesFetched,
    viewAsRole,
    clearAuthData,
    switchViewAsRole,
  };
  
  return <AuthContext.Provider value={providers}>{children}</AuthContext.Provider>;
};