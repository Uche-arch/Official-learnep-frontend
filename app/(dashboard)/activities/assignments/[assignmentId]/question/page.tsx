import RoleGuard from "@/app/guards/RoleGuard";
import AssignmentQuestionForm from "@/features/assignments/ui/pages/AssignmentQuestionForm";

export default function ViewAssignments() {
  return (
    <RoleGuard requiredRoles={["admin", "instructor"]}>
      <AssignmentQuestionForm />
    </RoleGuard>
  );
}
