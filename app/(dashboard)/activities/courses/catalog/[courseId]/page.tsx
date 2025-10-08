import RoleGuard from "@/app/guards/RoleGuard";
import CourseContent from "@/features/courses/ui/learner/pages/catalog/CourseContent";

export default function Catalog() {
  return (
    <RoleGuard requiredRoles={["admin", "instructor", "learner"]}>
      <CourseContent />
    </RoleGuard>
  );
};
