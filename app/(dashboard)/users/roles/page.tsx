import RoleGuard from "@/app/guards/RoleGuard";
import RolesAndPermissions from "@/features/roles/ui/RolesAndPermissions";

export default function roles() {
  return (
    <RoleGuard requiredRoles={["admin"]}>
      <RolesAndPermissions />
    </RoleGuard>
  );
};
