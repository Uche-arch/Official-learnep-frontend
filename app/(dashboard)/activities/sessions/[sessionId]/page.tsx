import RoleGuard from "@/app/guards/RoleGuard";
import Session from "@/features/sessions/ui/pages/Session";

export default function ViewSession() {
  return (
    <RoleGuard requiredRoles={['admin', 'instructor', "learner"]}>
      <Session />
    </RoleGuard>
  );
}
