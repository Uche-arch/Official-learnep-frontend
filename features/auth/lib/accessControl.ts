import { SubMenu } from "@/lib/constants/subMenus";

// Permissions checking function
export function accessControl(
  roles: string[],
  permissions: string[],
  userRole: string | null,
  userPermissions: string[],
) {
  if (!userRole) return false; // No role, no access
  
  const roleMatch = roles.includes(userRole); // Check if user's role matches
  const permissionMatch = !permissions.length || permissions.every(permission => userPermissions.includes(permission));
  
  return roleMatch && permissionMatch;
}

/**
 * Check if a user can access a submenu based on role and permissions
 */
export function canAccessSubMenu(
  subMenu: SubMenu,
  userRole: string | null,
  userPermissions: string[]
): boolean {
  if (!userRole) return false;
  
  // Role must match
  if (!subMenu.roles.includes(userRole)) return false;
  
  // If permissions are listed, user must have ALL
  if (subMenu.permissions && subMenu.permissions.length > 0) {
    return subMenu.permissions.every((perm) => userPermissions.includes(perm));
  }
  
  return true; // No permission restriction
}

/**
 * Check if a top-level menu should be displayed
 * (at least one accessible submenu)
 */
export function canAccessMenu(
  menuKey: string,
  subMenusMap: Record<string, SubMenu[]>,
  userRole: string | null,
  userPermissions: string[]
): boolean {
  const menuSubMenus = subMenusMap[menuKey] ?? [];
  return menuSubMenus.some((subMenu) =>
    canAccessSubMenu(subMenu, userRole, userPermissions)
  );
}

/**
 * Precompute accessible submenus for a user
 */
export function getAccessibleSubMenus(
  menuKey: string,
  subMenusMap: Record<string, SubMenu[]>,
  userRole: string | null,
  userPermissions: string[]
): SubMenu[] {
  return (subMenusMap[menuKey] ?? []).filter((subMenu) =>
    canAccessSubMenu(subMenu, userRole, userPermissions)
  );
}
