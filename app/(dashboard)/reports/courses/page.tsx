import RoleGuard from "@/app/guards/RoleGuard";
import CoursesReportLayout from "@/features/reports/courses/CoursesReportLayout";

export default function CoursesReport() {
  return (
    <RoleGuard requiredRoles={["admin", "instructor", "learner"]}>
      <CoursesReportLayout />
    </RoleGuard>
  );
}
