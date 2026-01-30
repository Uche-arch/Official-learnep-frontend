"use client";

import React, { useMemo, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { subMenus } from "@/lib/constants/subMenus";
import { useMenu } from "@/features/menu/hooks/useMenu";
import { useAuthData } from "@/features/auth/hooks/useAuthData";
import { useUserStore } from "@/features/users/stores/userStore";
import { canAccessMenu, getAccessibleSubMenus } from "@/features/auth/lib/accessControl";

const menus = [
  { name: "Home", key: "home" },
  { name: "Groups", key: "groups" },
  { name: "Users", key: "users" },
  { name: "Activities", key: "activities" },
  { name: "Social Learning", key: "socialLearning" },
  { name: "Reports", key: "reports" },
  { name: "Settings", key: "settings" },
];

export default function NavTabs() {
  const [pendingMenu, setPendingMenu] = useState<string | null>(null);
  const { viewAsRole } = useAuthData();
  const { activeMenu, setActiveMenu } = useMenu();
  const { currentUser: user } = useUserStore();
  const router = useRouter();
  const currentPath = usePathname();
  const permissions = useMemo(() => user?.permissions ?? [], [user]);
  
  // Filter top-level menus
  const filteredMenus = useMemo(
    () =>
      menus.filter((menu) =>
        canAccessMenu(menu.key, subMenus, viewAsRole, permissions)
      ),
    [viewAsRole, permissions]
  );
  
  // Precompute accessible submenus for each menu
  const accessibleSubMenus = useMemo(() => {
    const result: Record<string, typeof subMenus[string]> = {};
    filteredMenus.forEach((menu) => {
      result[menu.key] = getAccessibleSubMenus(menu.key, subMenus, viewAsRole, permissions);
    });
    return result;
  }, [filteredMenus, viewAsRole, permissions]);
  
  const navigateToFirstSubMenu = useCallback(
    (menuKey: string) => {
      const firstSubMenu = accessibleSubMenus[menuKey]?.[0];
      if (firstSubMenu) router.push(firstSubMenu.path);
    },
    [router, accessibleSubMenus]
  );
  
  useEffect(() => {
    const allSubMenus = Object.entries(subMenus)
      .flatMap(([menuKey, subs]) =>
        subs.map((subMenu) => ({ menuKey, ...subMenu }))
      );
    
    const matchedSubMenu = allSubMenus.find(
      (subMenu) =>
        (currentPath === subMenu.path || currentPath.startsWith(subMenu.path + "/")) &&
        getAccessibleSubMenus(subMenu.menuKey, subMenus, viewAsRole, permissions).some(
          (s) => s.id === subMenu.id
        )
    );
    
    const matchingMenu = matchedSubMenu?.menuKey;
    const activeMenuHasSubmenus = matchingMenu && accessibleSubMenus[matchingMenu]?.length > 0;
    
    if (!activeMenuHasSubmenus) {
      setActiveMenu(null);
      setPendingMenu(null);
      const fallbackMenu = filteredMenus[0]?.key;
      if (fallbackMenu) navigateToFirstSubMenu(fallbackMenu);
      return;
    }
    
    if (matchingMenu && matchingMenu !== activeMenu) {
      setActiveMenu(matchingMenu);
      setPendingMenu(null);
    } else if (!matchingMenu && filteredMenus.length > 0) {
      navigateToFirstSubMenu(filteredMenus[0].key);
    }
  }, [
    currentPath,
    activeMenu,
    setActiveMenu,
    filteredMenus,
    navigateToFirstSubMenu,
    viewAsRole,
    permissions,
    accessibleSubMenus
  ]);
  
  const currentActiveMenu = pendingMenu || activeMenu;
  const getFirstHref = (menuKey: string) =>
    accessibleSubMenus[menuKey]?.[0]?.path ?? "#";
  
  return (
    <div className="align-self-end overflow-auto">
      <div className="header-tabs overflow-auto mx-4 ms-lg-10 mb-5 mb-lg-0">
        <ul className="nav flex-nowrap text-nowrap">
          {filteredMenus.map((menu) => (
            <li key={menu.key} className="nav-item">
              <Link
                href={getFirstHref(menu.key)}
                prefetch
                className={`nav-link fw-normal pb-4 ${
                  currentActiveMenu === menu.key ? "active" : ""
                }`}
                onClick={() => setPendingMenu(menu.key)}
              >
                {menu.name}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
