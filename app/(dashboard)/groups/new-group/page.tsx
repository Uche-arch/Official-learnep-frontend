import RoleGuard from "@/app/guards/RoleGuard";
import GroupForm from "@/features/groups/ui/pages/GroupForm";

export default function NewGroup() {
  return (
    <RoleGuard requiredRoles={["admin"]}>
      <GroupForm />
    </RoleGuard>
  );
};
