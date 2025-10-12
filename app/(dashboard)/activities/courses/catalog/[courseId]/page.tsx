import RoleGuard from "@/app/guards/RoleGuard";
import CatalogCourseLayout from "@/features/courses/ui/learner/pages/catalog/CatalogCourseLayout";

export default function Catalog() {
  return (
    <RoleGuard requiredRoles={["admin", "instructor", "learner"]}>
      <CatalogCourseLayout />
    </RoleGuard>
  );
}
