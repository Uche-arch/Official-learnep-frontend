"use client";

import { ReactNode, useCallback, useMemo } from "react";
import { useAuthData } from "@/features/auth/hooks/useAuthData";

interface RouteGuardProps {
  requiredRoles?: string[];
  requiredPermissions?: string[];
  roleMap?: Record<string, ReactNode>;
  fallback?: ReactNode;
  children?: ReactNode;
}

export default function RoleGuard({
  requiredRoles,
  requiredPermissions,
  roleMap,
  fallback,
  children,
}: RouteGuardProps) {
  const { viewAsRole, user, isUserFetched } = useAuthData();
  const userRole = viewAsRole ?? "";
  
  // Checks if the user has one or more permissions
  const hasPermissions = useCallback((requiredPermissions?: string[]) => {
    if (!requiredPermissions || requiredPermissions.length === 0) return true; // No permissions needed
      return requiredPermissions.some(permission => user?.permissions.includes(permission));
    },
    [user]
  );
  
  const content = useMemo(() => {
    if (requiredRoles && requiredRoles.length > 0 && !requiredRoles.includes(userRole)) {
      return <p>You are not authorized for this role.</p>;
    }
    
    if (
      requiredPermissions &&
      requiredPermissions.length > 0 &&
      !hasPermissions(requiredPermissions)
    ) {
      return <p>You lack permissions for this page.</p>;
    }
    
    if (roleMap && roleMap[userRole]) return roleMap[userRole];
    if (roleMap && fallback) return fallback;
    
    return children;
  }, [userRole, requiredRoles, requiredPermissions, hasPermissions, roleMap, fallback, children]);
  
  if (!user || !isUserFetched) {
    return null;
  }
  
  return <>{content}</>;
}
