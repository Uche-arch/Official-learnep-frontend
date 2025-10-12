import RoleGuard from "@/app/guards/RoleGuard";
import MyCoursesCourseLayout from "@/features/courses/ui/learner/pages/my_courses/MyCoursesCourseLayout";

export default function MyCourses() {
  return (
    <RoleGuard requiredRoles={["admin", "instructor", "learner"]}>
      <MyCoursesCourseLayout />
    </RoleGuard>
  );
}
