"use client";

import { usePathname } from "next/navigation";
import React, {useCallback, useMemo} from "react";
import { subMenus } from "@/lib/constants/subMenus";
import { useUserStore } from "@/features/users/stores/userStore";
import { useAuthData } from "@/features/auth/hooks/useAuthData";
import { DataProvider } from "@/features/data/providers/DataProvider";
import { MenuProvider } from "@/features/menu/providers/MenuProvider";
import HeaderTopBar from "@/components/dashboard/topbar/HeaderTopBar";
import HeaderNavbar from "@/components/dashboard/navbar/HeaderNavBar";
import DashboardFooter from "@/components/dashboard/layout/DashboardFooter";
import "@/styles/plugins/custom/datatables/datatables.bundle.css";

interface SubMenu {
  id: string;
  name: string;
  path: string;
  roles?: string[];
  permissions?: string[];
}

export default function DashboardClientLayout({ children }: { children: React.ReactNode }) {
  const { viewAsRole } = useAuthData();
  
  const currentPath = usePathname();
  
  const { currentUser: user } = useUserStore();
  const permissions = useMemo(() => user?.permissions ?? [], [user]);
  
  // Ensure a role is always a string
  const userRole = viewAsRole ?? "";
  
  // Find the exact matching submenu
  const matchedSubMenu: SubMenu | undefined = Object.values(subMenus)
    .flat()
    .find((subMenu) => subMenu.path === currentPath
    );
  
  // Function to determine the parent submenu
  const getParentSubMenu = useCallback((path: string): SubMenu | undefined => {
    const pathSegments = path.split("/").filter(Boolean); // Remove empty parts
    let matchedParent: SubMenu | undefined = undefined;
    
    // Traverse from the longest path to the shortest to find the most specific parent
    for (let i = pathSegments.length - 1; i >= 0; i--) {
      const subPath = `/${pathSegments.slice(0, i + 1).join("/")}`; // Build paths step by step
      matchedParent = Object.values(subMenus).flat().find(menuItem => menuItem.path === subPath);
      if (matchedParent) break; // Stop at the first found parent
    }
    
    return matchedParent;
  }, []);
  
  const parentSubMenu: SubMenu | undefined = getParentSubMenu(currentPath);
  
  // Always fallback to the parent menu if no exact match
  const effectiveSubMenu = matchedSubMenu || parentSubMenu || null;
  
  // Function to check if the user has access to a menu
  const checkAccess = useCallback((menu: SubMenu | null) => {
    if (!menu) return true; // No submenu? Assume access is allowed.
    
    const hasRole = !menu.roles || menu.roles.length === 0 || menu.roles.includes(userRole);
    const hasPermission: boolean = !menu.permissions || menu.permissions.length === 0 || menu.permissions.some((permission) => permissions.includes(permission));
    
    return hasRole && hasPermission;
  }, [permissions, userRole]);
  
  const hasAccess = checkAccess(effectiveSubMenu);
  
  return (
    <DataProvider>
      <MenuProvider>
        <div className="header-extended header-fixed header-tablet-and-mobile-fixed">
          <div className="d-flex flex-column flex-root">
            <div className="page d-flex flex-row flex-column-fluid">
              <div className="wrapper d-flex flex-column flex-row-fluid">
                <div className="header theme-background-green">
                  <HeaderTopBar /> {/* Top Menus */}
                  <HeaderNavbar activeSubMenu={effectiveSubMenu?.path || ""} /> {/* Sub Menus */}
                </div>
                
                <div className="d-flex flex-column-fluid align-items-start container-xxl">
                  <div className="content flex-row-fluid">
                    {children}
                  </div>
                </div>
                
                <div className="footer py-4 d-flex flex-lg-column" id="kt_footer">
                  <DashboardFooter />
                </div>
              </div>
            </div>
          </div>
        </div>
      </MenuProvider>
    </DataProvider>
  );
};
