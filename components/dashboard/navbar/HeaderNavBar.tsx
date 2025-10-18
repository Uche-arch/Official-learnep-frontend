"use client";

import { useMemo } from "react";
import Link from "next/link";
import { subMenus } from "@/lib/constants/subMenus";
import { useMenu } from "@/features/menu/hooks/useMenu";
import { accessControl } from "@/features/auth/lib/accessControl";
import { useUserStore } from "@/features/users/stores/userStore";

interface HeaderNavBarProps {
  activeSubMenu: string;
}

export default function HeaderNavbar({ activeSubMenu }: HeaderNavBarProps) {
  const { activeMenu } = useMenu();
  
  const { currentUser: user } = useUserStore();
  const role = user?.roleName ?? null;
  const permissions = useMemo(() => user?.permissions ?? [], [user]);
  
  // Filter accessible submenus based on a role and permissions
  const currentSubMenu = useMemo(
    () =>
      (activeMenu ? subMenus[activeMenu] : []).filter((subMenu) =>
        accessControl(subMenu.roles || [], subMenu.permissions || [], role, permissions)
      ),
    [activeMenu, role, permissions]
  );
  
  return (
    <div
      className="header-navs d-flex align-items-stretch flex-stack h-lg-70px w-100 py-5 py-lg-0 overflow-hidden overflow-lg-visible">
      <div className="d-lg-flex container-xxl w-100">
        <div className="d-lg-flex flex-column justify-content-lg-center w-100">
          <div className="tab-content">
            
            {/* Home submenu - Menu tab 1*/}
            <div className={`tab-pane fade ${activeMenu ? "show active" : ""}`}>
              <div className="d-flex flex-column flex-lg-row flex-lg-stack flex-wrap gap-2 px-4 px-lg-0">
                <div className="d-flex flex-column flex-lg-row gap-2">
                  {currentSubMenu.map((submenu) => (
                    <Link
                      href={submenu.path}
                      key={submenu.id}
                      prefetch
                      className={`submenu-link ${activeSubMenu === submenu.path ? "active" : ""}`}
                    >
                      {submenu.name}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
