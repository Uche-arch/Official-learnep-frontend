import RoleGuard from "@/app/guards/RoleGuard";
import Sessions from "@/features/sessions/ui/pages/Sessions";

export default function ListSessions() {
  return (
    <RoleGuard requiredRoles={['admin', 'instructor', 'learner']}>
      <Sessions />
    </RoleGuard>
  );
}
