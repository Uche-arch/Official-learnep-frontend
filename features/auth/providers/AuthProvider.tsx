"use client";

import React, {useCallback, useEffect, useMemo, useState} from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  clearSessionViewAsRole,
  getEffectiveViewAsRole,
  setSessionViewAsRole,
  setSignedViewAsToken,
} from "@/features/auth/stores/viewAsRoleStore";
import { AuthContext } from "@/features/auth/context/AuthContext";
import { clearAccessToken } from "@/features/auth/stores/tokenStore";
import { useInitializeAuth } from "@/features/auth/hooks/useInitializeAuth";
import { useAuthStore } from "@/features/auth/stores/authStore";
import { useRoles } from "@/features/roles/hooks/useRole";
import { useCurrentUser } from "@/features/users/hooks/useUsers";
import { usePermissions } from "@/features/permissions/hooks/usePermission";
import { useCurrentOrganization } from "@/features/organization/hooks/useOrganization";

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const queryClient = useQueryClient();
  
  const { roles, isRolesFetched } = useRoles();
  const { user, isUserFetched } = useCurrentUser();
  const { permissions, isPermissionsFetched } = usePermissions();
  const { organization, isOrganizationFetched } = useCurrentOrganization();
  
  useInitializeAuth();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const role = user?.roleName;
  
  const isAdmin = useMemo(
    () => isAuthenticated && role === "admin",
    [isAuthenticated, role]
  );
  
  const [viewAsRole, setViewAsRole] = useState<string | null>(null);
  
  // Sync the viewAsRole
  useEffect(() => {
    if (user) setSignedViewAsToken(user.viewAsToken);
    
    const storedRole = getEffectiveViewAsRole();
    setViewAsRole(storedRole);
  }, [user]);
  
  // switch a role with immediate update
  const switchViewAsRole = useCallback(
    (newRole: string) => {
      setSessionViewAsRole(newRole);
      
      const stored = getEffectiveViewAsRole();
      setViewAsRole(stored);
    },
    []
  );
  
  const clearAuthData = useCallback(() => {
    // reset queries
    queryClient.clear();
    
    // reset tokens & session
    clearAccessToken();
    clearSessionViewAsRole();
    setViewAsRole(null);
    
    // Clear anything in session and local storage
    sessionStorage.clear();
    localStorage.clear();
    
    // mark store as signed out
    useAuthStore.getState().setAuthenticated(false);
  }, [queryClient]);
  
  const providers = {
    isAuthenticated,
    user,
    isUserFetched,
    organization,
    isOrganizationFetched,
    roles: roles ?? [],
    isRolesFetched,
    permissions: permissions ?? [],
    isPermissionsFetched,
    isAdmin,
    viewAsRole,
    clearAuthData,
    switchViewAsRole,
  };
  
  return <AuthContext.Provider value={providers}>{children}</AuthContext.Provider>;
};