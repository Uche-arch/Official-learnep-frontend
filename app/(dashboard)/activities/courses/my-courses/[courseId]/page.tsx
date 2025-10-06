import RoleGuard from "@/app/guards/RoleGuard";
import CourseContent from "@/features/courses/ui/learner/pages/my_courses/CourseContent";

export default function MyCourses() {
  return (
    <RoleGuard requiredRoles={["admin", "instructor", "learner"]}>
      <CourseContent />
    </RoleGuard>
  );
};
