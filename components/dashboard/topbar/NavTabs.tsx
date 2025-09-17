"use client";

import React, {useCallback, useEffect, useMemo, useState} from "react";
import { useRouter, usePathname } from "next/navigation";
import { subMenus } from "@/lib/constants/subMenus";
import { useMenu } from "@/features/menu/hooks/useMenu";
import { useAuthData } from "@/features/auth/hooks/useAuthData";
import { useUserStore } from "@/features/users/stores/userStore";
import Link from "next/link";

// Top level menu
const menus = [
  { name: "Home", key: "home" },
  { name: "Groups", key: "groups" },
  { name: "Users", key: "users" },
  { name: "Activities", key: "activities" },
  { name: "Social Learning", key: "socialLearning" },
  { name: "Reports", key: "reports" },
  { name: "Settings", key: "settings" },
];

// Check if a menu can be accessed based on a user role
const canAccessMenu = (menuKey: string, userRole: string | null) => {
  const menuSubMenus = subMenus[menuKey];
  
  if (!menuSubMenus || menuSubMenus.length === 0) return false;
  
  return menuSubMenus.some(
    (subMenu) =>
      (!subMenu.roles || !userRole || subMenu.roles.includes(userRole)) &&
      (!subMenu.permissions || subMenu.permissions.length === 0)
  );
};

export default function NavTabs() {
  const [pendingMenu, setPendingMenu] = useState<string | null>(null);
  
  const { viewAsRole } = useAuthData();
  const { activeMenu, setActiveMenu } = useMenu();
  
  const router = useRouter();
  const currentPath = usePathname();
  
  const { currentUser: user } = useUserStore();
  const permissions = useMemo(() => user?.permissions ?? [], [user]);
  
  // Filter menus based on a user role — only show menus where at least one submenu matches the role
  const filteredMenus = menus.filter(menu => canAccessMenu(menu.key, viewAsRole));
  
  // Navigate to the first accessible submenu of a given menu
  const navigateToFirstSubMenu = useCallback(
    (menuKey: string) => {
      const firstSubMenu = subMenus[menuKey]?.find(subMenu =>
        (!subMenu.roles || subMenu.roles.includes(viewAsRole!)) && // Skip role check if a role is null
        (!subMenu.permissions?.length || subMenu.permissions.some(p => permissions.includes(p)))
      );
      
      if (firstSubMenu) {
        router.push(firstSubMenu.path);
      }
    },
    [router, permissions, viewAsRole]
  );
  
  // Handle when a menu is clicked
  const handleMenuClick = useCallback(
    (menuKey: string) => {
      if (activeMenu !== menuKey) {
        setPendingMenu(menuKey);
        navigateToFirstSubMenu(menuKey);
      }
    },
    [activeMenu, navigateToFirstSubMenu]
  );
  
  // Sync an active menu with URL
  useEffect(() => {
    // Flatten all submenus into an array of { menuKey, path, roles, permissions }
    const allSubMenus = Object.entries(subMenus)
      .flatMap(([menuKey, subMenus]) =>
        subMenus.map(subMenu => ({
          menuKey,
          ...subMenu,
        }))
      )
      // Sort to prioritize longer paths first
      .sort((a, b) => b.path.length - a.path.length);
    
    const matchedSubMenu = allSubMenus.find(subMenu =>
      (currentPath === subMenu.path || currentPath.startsWith(subMenu.path + "/")) &&
      (!subMenu.roles || subMenu.roles.includes(viewAsRole!)) &&
      (!subMenu.permissions?.length || subMenu.permissions.some(p => permissions.includes(p)))
    );
    
    const matchingMenu = matchedSubMenu?.menuKey;
    const activeMenuHasSubmenus = matchingMenu && subMenus[matchingMenu]?.length > 0;
    
    if (!activeMenuHasSubmenus) {
      setActiveMenu(null);
      setPendingMenu(null);
      
      const fallbackMenu = filteredMenus[0]?.key;
      if (fallbackMenu) {
        navigateToFirstSubMenu(fallbackMenu);
      }
      return;
    }
    
    if (matchingMenu && matchingMenu !== activeMenu) {
      setActiveMenu(matchingMenu);
      setPendingMenu(null);
    } else if (!matchingMenu && filteredMenus.length > 0) {
      const firstMenu = filteredMenus[0]?.key;
      if (firstMenu) {
        navigateToFirstSubMenu(firstMenu);
      }
    }
  }, [
    currentPath,
    activeMenu,
    setActiveMenu,
    filteredMenus,
    navigateToFirstSubMenu,
    viewAsRole,
    permissions
  ]);
  
  const currentActiveMenu = pendingMenu || activeMenu;
  
  // Precompute first accessible submenu path for each menu
  const getFirstHref = (menuKey: string) => {
    const firstSubMenu = subMenus[menuKey]?.find(
      (subMenu) =>
        (!subMenu.roles || subMenu.roles.includes(viewAsRole!)) &&
        (!subMenu.permissions?.length ||
          subMenu.permissions.some((p) => permissions.includes(p)))
    );
    return firstSubMenu?.path ?? "#";
  };
  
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
};
