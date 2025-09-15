"use client";

import React, {useCallback, useEffect, useMemo, useState} from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { subMenus } from "@/lib/constants/subMenus";
import { useMenu } from "@/features/menu/hooks/useMenu";
import { useAuthData } from "@/features/auth/hooks/useAuthData";
import { useUserStore } from "@/features/users/stores/userStore";

interface Menu {
  name: string;
  key: string;
}

interface SubMenu {
  name: string;
  path: string;
  roles?: string[];
  permissions?: string[];
}

const menus: Menu[] = [
  { name: "Home", key: "home" },
  { name: "Groups", key: "groups" },
  { name: "Users", key: "users" },
  { name: "Activities", key: "activities" },
  { name: "Social Learning", key: "socialLearning" },
  { name: "Reports", key: "reports" },
  { name: "Settings", key: "settings" },
];

const canAccessSubMenu = (
  subMenu: SubMenu,
  role: string | null,
  permissions: readonly string[]
): boolean => {
  const roleAllowed = !subMenu.roles || (!!role && subMenu.roles.includes(role));
  const permsAllowed =
    !subMenu.permissions?.length ||
    subMenu.permissions.some((p) => permissions.includes(p));
  return (roleAllowed && permsAllowed);
};

export default function NavTabs() {
  const pathname = usePathname();
  const router = useRouter();
  const { activeMenu, setActiveMenu } = useMenu();
  const { viewAsRole } = useAuthData();
  const { currentUser: user } = useUserStore();
  const [pendingMenu, setPendingMenu] = useState<string | null>(null);
  
  // stable typed map for subMenus imported from constants
  const subMenusMap = useMemo(
    () => (subMenus as unknown) as Record<string, SubMenu[]>,
    []
  );
  
  // memoize permissions to keep dependencies stable (fixes ESLint)
  const permissions = useMemo(() => user?.permissions ?? [], [user?.permissions]);
  
  // menus that have at least one accessible submenu
  const filteredMenus = useMemo(
    () =>
      menus.filter((menu) =>
        (subMenusMap[menu.key] ?? []).some((sub) =>
          canAccessSubMenu(sub, viewAsRole ?? null, permissions)
        )
      ),
    [subMenusMap, viewAsRole, permissions]
  );
  
  // precompute for each menu the first accessible submenu path
  const firstAccessiblePath = useMemo(() => {
    const map: Record<string, string | null> = {};
    for (const menu of filteredMenus) {
      const first = (subMenusMap[menu.key] ?? []).find((sub) =>
        canAccessSubMenu(sub, viewAsRole ?? null, permissions)
      );
      map[menu.key] = first?.path ?? null;
    }
    return map;
  }, [filteredMenus, subMenusMap, viewAsRole, permissions]);
  
  const allSubMenus = useMemo(
    () =>
      Object.entries(subMenusMap).flatMap(([menuKey, subs]) =>
        subs.map((sub) => ({ menuKey, ...sub }))
      ),
    [subMenusMap]
  );
  
  // Navigate to the first accessible submenu of a given menu
  const navigateToFirstSubMenu = useCallback(
    (menuKey: string) => {
      const permissions = user?.permissions ?? [];
      
      const firstSubMenu = subMenus[menuKey]?.find(subMenu =>
        (!subMenu.roles || subMenu.roles.includes(viewAsRole!)) && // Skip role check if a role is null
        (!subMenu.permissions?.length || subMenu.permissions.some(p => permissions.includes(p)))
      );
      
      if (firstSubMenu) {
        router.push(firstSubMenu.path);
      }
    },
    [user, router, viewAsRole]
  );
  
  const currentActiveMenu = pendingMenu ?? activeMenu;
  
  // Sync an active menu with the current path.
  useEffect(() => {
    const currentPath = location.pathname;
    const permissions = user?.permissions ?? [];
    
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
    
    const activeMenuStillValid =
      currentActiveMenu &&
      filteredMenus.some(menu => menu.key === currentActiveMenu);
    
    if (!activeMenuStillValid) {
      const fallbackMenu = filteredMenus[0]?.key;
      if (fallbackMenu) {
        navigateToFirstSubMenu(fallbackMenu);
        setActiveMenu(fallbackMenu);
      } else {
        setActiveMenu(null);
      }
      setPendingMenu(null);
      return;
    }
    
    if (matchingMenu && matchingMenu !== activeMenu) {
      setActiveMenu(matchingMenu);
      setPendingMenu(null);
    } else if (!matchingMenu && filteredMenus.length > 0) {
      const firstMenu = filteredMenus[0]?.key;
      if (firstMenu) {
        navigateToFirstSubMenu(firstMenu);
        setActiveMenu(firstMenu);
      }
    }
  }, [pathname, allSubMenus, viewAsRole, permissions, activeMenu, setActiveMenu, filteredMenus, firstAccessiblePath, router, user, navigateToFirstSubMenu, currentActiveMenu]);
  
  return (
    <div className="align-self-end overflow-auto">
      <div className="header-tabs overflow-auto mx-4 ms-lg-10 mb-5 mb-lg-0">
        <ul className="nav flex-nowrap text-nowrap">
          {filteredMenus.map((menu) => {
            const href = firstAccessiblePath[menu.key];
            if (!href) {
              return (
                <li key={menu.key} className="nav-item">
                  <span className="nav-link disabled">{menu.name}</span>
                </li>
              );
            }
            
            return (
              <li key={menu.key} className="nav-item">
                <Link
                  href={href}
                  prefetch={true}
                  className={`nav-link fw-normal pb-4 ${
                    currentActiveMenu === menu.key ? "active" : ""
                  }`}
                  onClick={() => {
                    setPendingMenu(menu.key);
                  }}
                >
                  {menu.name}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
};
