"use client";

import { ReactNode, useCallback, useMemo, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuthData } from "@/features/auth/hooks/useAuthData";
import { ROUTES } from "@/lib/constants/routes";

type RouteResolver = (parts: string[]) => string | null;

const routeFallbacks: { pattern: RegExp; resolver: RouteResolver }[] = [
  // Groups: always go back to /groups
  {
    pattern: /^groups(\/|$)/,
    resolver: () => ROUTES.DASHBOARD.GROUPS.LIST_GROUPS,
  },
  
  // Users: always go back to /users
  {
    pattern: /^users(\/|$)/,
    resolver: () => ROUTES.DASHBOARD.USERS.LIST_USERS,
  },
  
  // Activities: /activities/:type → /activities/:type
  {
    pattern: /^activities\/([^/]+)/,
    resolver: (parts) => `/activities/${parts[1]}`,
  },
];

// Default: chop last segment
function defaultResolver(parts: string[]) {
  if (parts.length <= 1) return "/";
  return "/" + parts.slice(0, parts.length - 1).join("/");
}

function resolveParentRoute(pathname: string): string {
  const parts = pathname.split("/").filter(Boolean);
  if (parts.length === 0) return "/";
  
  const path = parts.join("/");
  
  for (const { pattern, resolver } of routeFallbacks) {
    if (pattern.test(path)) {
      return resolver(parts) as string;
    }
  }
  
  return defaultResolver(parts);
}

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
  const userPermissions = useMemo(() => user?.permissions ?? [], [user]);
  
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
        userPermissions.includes(permission)
      );
    },
    [userPermissions]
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
      const target = resolveParentRoute(pathname ?? "/");
      router.replace(target);
    }
  }, [isAuthorized, isUserFetched, user, router, parentRoutes, pathname]);
  
  if (!user || !isUserFetched) return null;
  if (!isAuthorized) return null;
  
  if (roleMap && roleMap[userRole]) return <>{roleMap[userRole]}</>;
  if (roleMap && fallback) return <>{fallback}</>;
  
  return <>{children}</>;
}
