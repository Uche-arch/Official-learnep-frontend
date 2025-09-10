// Permissions checking function
export function accessControl(
  roles: string[],
  permissions: string[],
  userRole: string | null,
  userPermissions: string[],
) {
  if (!userRole) return false; // No role, no access
  
  const roleMatch = roles.includes(userRole); // Check if user's role matches
  const permissionMatch = !permissions.length || permissions.some(permission => userPermissions.includes(permission));
  
  return roleMatch && permissionMatch;
}
