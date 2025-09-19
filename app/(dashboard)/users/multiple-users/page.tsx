import RoleGuard from "@/app/guards/RoleGuard";
import MultipleUsersForm from "@/features/users/ui/pages/MultipleUsersForm";

export default function MultipleUsers() {
  return (
    <RoleGuard requiredRoles={["admin"]}>
      <MultipleUsersForm />
    </RoleGuard>
  );
};
