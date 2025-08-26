"use client";

import React, { useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import { ROUTES } from "@/lib/constants/routes";
import { subMenus } from "@/lib/constants/subMenus";
import { useAuthData } from "@/features/auth/hooks/useAuthData";
import { DataProvider } from "@/features/data/providers/DataProvider";
import { MenuProvider } from "@/features/menu/providers/MenuProvider";
import { canAccessSubMenu } from "@/features/auth/lib/canAccessSubMenu";
import HeaderTopBar from "@/components/dashboard/topbar/HeaderTopBar";
import HeaderNavbar from "@/components/dashboard/navbar/HeaderNavBar";
import "@/styles/plugins/custom/datatables/datatables.bundle.css";

interface SubMenuProps {
  id: string;
  name: string;
  path: string;
  roles?: string[];
  permissions?: string[];
}

/**
 * Enforces authorization for the current page. \
 * In effect, "can the user access this page they navigated to?"
 *
 * Steps:
 *
 * 1. Get the current path.
 *
 * 2. Try to match an exact submenu (matchedSubMenu).
 *
 * 3. If none, walk backwards in the path to find a parent (getParentSubMenu).
 *
 * 4. Decide the “effective submenu” (matchedSubMenu || parentSubMenu).
 *
 * 5. Run checkAccess(menu) → true if role + permission match.
 *
 * 6. Render children or deny access.
 */
export default function DashboardLayout({ children, }: { children: React.ReactNode }) {
  const { viewAsRole, permissions } = useAuthData();
  const router = useRouter();
  
  const currentPath = typeof window !== "undefined" ? window.location.pathname : "/";
  const role = viewAsRole ?? "";
  
  // Find the exact matching submenu
  const matchedSubMenu: SubMenuProps | undefined = Object.values(subMenus)
    .flat()
    .find((subMenu) => subMenu.path === currentPath
    );
  
  // Function to determine the parent submenu
  const getParentSubMenu = useCallback((path: string): SubMenuProps | undefined => {
    const pathSegments = path.split("/").filter(Boolean); // Remove empty parts
    let matchedParent: SubMenuProps | undefined = undefined;
    
    // Traverse from the longest path to the shortest to find the most specific parent
    for (let i = pathSegments.length - 1; i >= 0; i--) {
      const subPath = `/${pathSegments.slice(0, i + 1).join("/")}`; // Build paths step by step
      matchedParent = Object.values(subMenus).flat().find(menuItem => menuItem.path === subPath);
      if (matchedParent) break; // Stop at the first found parent
    }
    
    return matchedParent;
  }, []);
  
  const parentSubMenu: SubMenuProps | undefined = getParentSubMenu(currentPath);
  
  // Always fallback to the parent menu if no exact match
  const effectiveSubMenu = matchedSubMenu || parentSubMenu || null;
  
  // Determine if the user has access
  const hasAccess = effectiveSubMenu
    ? canAccessSubMenu(effectiveSubMenu, role, permissions)
    : true;
  
  // Redirect immediately if user doesn’t have access
  useEffect(() => {
    if (!hasAccess) {
      const prevUrl = sessionStorage.getItem("prevUrl");
      
      if (prevUrl) {
        router.replace(prevUrl);
      } else {
        router.replace(ROUTES.DASHBOARD.HOME || "/unauthorize");
      }
    }
    
    // Save the current path so it can be used as "previous"
    sessionStorage.setItem("prevUrl", currentPath);
  }, [hasAccess, currentPath, router]);
  
  // if (!hasAccess) {
  //   // Don’t render anything while redirecting
  //   return null;
  // }
  
  return (
    <DataProvider>
      <MenuProvider>
        <div className="header-extended header-fixed header-tablet-and-mobile-fixed">
          <div className="d-flex flex-column flex-root">
            <div className="page d-flex flex-row flex-column-fluid">
              <div className="wrapper d-flex flex-column flex-row-fluid">
                {/* Navigation menu with dynamic submenu */}
                <div className="header theme-background-green">
                  <HeaderTopBar />
                  <HeaderNavbar activeSubMenu={effectiveSubMenu?.path || ""} />
                </div>
                
                {/* Render the selected menu page dynamically or show no access message */}
                <div className="d-flex flex-column-fluid align-items-start container-xxl">
                  <div className="content flex-row-fluid">
                    {children}
                  </div>
                </div>
                
                {/* Footer of the page */}
                <div className="footer py-4 d-flex flex-lg-column" id="kt_footer">
                </div>
              </div>
            </div>
          </div>
        </div>
      </MenuProvider>
    </DataProvider>
  );
};
