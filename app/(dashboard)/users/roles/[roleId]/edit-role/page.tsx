import RoleGuard from "@/app/guards/RoleGuard";
import EditRolesAndPermissions from "@/features/roles/ui/EditRolesAndPermissions";

export default function EditRole() {
  return (
    <RoleGuard requiredRoles={["admin"]}>
      <EditRolesAndPermissions />
    </RoleGuard>
  );
};
