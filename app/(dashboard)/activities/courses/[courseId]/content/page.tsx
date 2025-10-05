import RoleGuard from "@/app/guards/RoleGuard";
import CreateCourseContentLayout from "@/features/courses/ui/pages/content/CreateCourseContentLayout";

export default function CreateCourseContent() {
  return (
    <RoleGuard requiredRoles={["admin", "instructor"]}>
      <CreateCourseContentLayout />
    </RoleGuard>
  );
};
