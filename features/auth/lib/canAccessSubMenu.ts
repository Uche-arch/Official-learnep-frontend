// Check access (roles and permissions) for a submenu
export function canAccessSubMenu(
  subMenu: { roles?: string[]; permissions?: string[] },
  userRole: string | null,
  userPermissions: string[]
): boolean {
  const hasRole =
    !subMenu.roles ||
    subMenu.roles.length === 0 ||
    (userRole != null && subMenu.roles.includes(userRole));
  
  const hasPermission =
    !subMenu.permissions ||
    subMenu.permissions.length === 0 ||
    subMenu.permissions.some(p => userPermissions.includes(p));
  
  return hasRole && hasPermission;
}
