import RoleGuard from "@/app/guards/RoleGuard";
import Users from "@/features/users/ui/pages/Users";

export default function UsersList() {
  return (
    <RoleGuard requiredRoles={["admin"]}>
      <Users />
    </RoleGuard>
  );
};
