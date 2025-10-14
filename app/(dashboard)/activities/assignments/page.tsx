import RoleGuard from "@/app/guards/RoleGuard";
import Assignments from "@/features/assignments/ui/pages/Assignments";

export default function ListAssignments() {
  return (
    <RoleGuard requiredRoles={["admin", "instructor", "learner"]}>
      <Assignments />
    </RoleGuard>
  );
}
