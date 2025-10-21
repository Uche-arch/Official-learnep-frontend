import RoleGuard from "@/app/guards/RoleGuard";
import UserReportLayout from "@/features/reports/users/UserReportLayout";

export default function UserReport() {
  return (
    <RoleGuard requiredRoles={["admin", "instructor", "learner"]}>
      <UserReportLayout />
    </RoleGuard>
  );
}
