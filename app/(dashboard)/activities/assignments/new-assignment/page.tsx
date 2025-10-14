import RoleGuard from "@/app/guards/RoleGuard";
import AddAssignmentForm from "@/features/assignments/ui/pages/AddAssignmentForm";

export default function NewAssignments() {
  return (
    <RoleGuard requiredRoles={['admin', 'instructor']}>
      <AddAssignmentForm />
    </RoleGuard>
  );
}
