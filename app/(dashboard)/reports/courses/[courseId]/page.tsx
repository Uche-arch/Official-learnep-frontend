import RoleGuard from "@/app/guards/RoleGuard";
import CourseReportLayout from "@/features/reports/courses/CourseReportLayout";

export default function CourseReport() {
  return (
    <RoleGuard requiredRoles={["admin", "instructor", "learner"]}>
      <CourseReportLayout />
    </RoleGuard>
  );
}
