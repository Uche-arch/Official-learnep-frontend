import RoleGuard from "@/app/guards/RoleGuard";
import CreateSessionLayout from "@/features/sessions/ui/pages/CreateSessionLayout";

export default function NewSession() {
  return (
    <RoleGuard requiredRoles={['admin', 'instructor']}>
      <CreateSessionLayout />
    </RoleGuard>
  );
}
