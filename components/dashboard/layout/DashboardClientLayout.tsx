"use client";

import { usePathname } from "next/navigation";
import React, { useMemo } from "react";
import { subMenus } from "@/lib/constants/subMenus";
import { DataProvider } from "@/features/data/providers/DataProvider";
import { MenuProvider } from "@/features/menu/providers/MenuProvider";
import HeaderTopBar from "@/components/dashboard/topbar/HeaderTopBar";
import HeaderNavbar from "@/components/dashboard/navbar/HeaderNavBar";
import DashboardFooter from "@/components/dashboard/layout/DashboardFooter";

interface SubMenu {
  id: string;
  name: string;
  path: string;
  roles?: string[];
  permissions?: string[];
}

export default function DashboardClientLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  
  // Use a memoized value to find the effective submenu based on the current path
  const effectiveSubMenu = useMemo(() => {
    const matchedSubMenu: SubMenu | undefined = Object.values(subMenus)
      .flat()
      .find((subMenu) => subMenu.path === pathname);
    
    return matchedSubMenu || null;
  }, [pathname]);
  
  return (
    <DataProvider>
      <MenuProvider>
        <div className="header-extended header-fixed header-tablet-and-mobile-fixed">
          <div className="d-flex flex-column flex-root">
            <div className="page d-flex flex-row flex-column-fluid">
              <div className="wrapper d-flex flex-column flex-row-fluid">
                <div className="header theme-background-green">
                  <HeaderTopBar />
                  <HeaderNavbar activeSubMenu={effectiveSubMenu?.path || ""} />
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
