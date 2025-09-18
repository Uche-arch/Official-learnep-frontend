"use client";

import { ReactNode, useCallback, useMemo, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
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
  
  const router = useRouter();
  const pathname = usePathname();
  
  // Build a list of parent routes from most specific to least
  const parentRoutes = useMemo(() => {
    if (!pathname) return ["/"];
    const parts = pathname.split("/").filter(Boolean);
    
    const paths: string[] = [];
    for (let i = parts.length; i > 0; i--) {
      paths.push("/" + parts.slice(0, i).join("/"));
    }
    paths.push("/"); // root fallback
    return paths;
  }, [pathname]);
  
  // Checks if the user has one or more permissions
  const hasPermissions = useCallback(
    (requiredPermissions?: string[]) => {
      if (!requiredPermissions || requiredPermissions.length === 0) return true;
      return requiredPermissions.some((permission) =>
        user?.permissions.includes(permission)
      );
    },
    [user]
  );
  
  // Check if the user has the required role and permissions
  const isAuthorized = useMemo(() => {
    if (requiredRoles && requiredRoles.length > 0 && !requiredRoles.includes(userRole)) {
      return false;
    }
    
    return !(requiredPermissions &&
      requiredPermissions.length > 0 &&
      !hasPermissions(requiredPermissions));
    
  }, [userRole, requiredRoles, requiredPermissions, hasPermissions]);
  
  // Redirect unauthorized users up the route chain
  useEffect(() => {
    if (isUserFetched && user && !isAuthorized) {
      // The First parent is parentRoutes[1], last fallback is "/"
      const target = parentRoutes[1] ?? "/";
      router.replace(target);
    }
  }, [isAuthorized, isUserFetched, user, router, parentRoutes]);
  
  if (!user || !isUserFetched) return null;
  if (!isAuthorized) return null;
  
  if (roleMap && roleMap[userRole]) return <>{roleMap[userRole]}</>;
  if (roleMap && fallback) return <>{fallback}</>;
  
  return <>{children}</>;
}
