import RoleGuard from "@/app/guards/RoleGuard";
import AssignmentForm from "@/features/assignments/ui/pages/AssignmentForm";

export default function NewAssignments() {
  return (
    <RoleGuard requiredRoles={['admin', 'instructor']}>
      <AssignmentForm />
    </RoleGuard>
  );
}
