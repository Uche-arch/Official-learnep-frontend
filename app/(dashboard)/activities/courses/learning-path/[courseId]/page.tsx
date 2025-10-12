import RoleGuard from "@/app/guards/RoleGuard";
import LearningPathCourseLayout from "@/features/courses/ui/learner/pages/learning_path/LearningPathCourseLayout";

export default function LearningPath() {
  return (
    <RoleGuard requiredRoles={["admin", "instructor", "learner"]}>
      <LearningPathCourseLayout />
    </RoleGuard>
  );
}
