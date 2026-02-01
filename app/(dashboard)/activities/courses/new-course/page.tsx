"use client";

import RoleGuard from "@/app/guards/RoleGuard";
import CourseWizard from "@/features/courses/ui/pages/CourseWizard";

export default function NewCourse() {
  return (
    <RoleGuard requiredRoles={["admin", "instructor"]}>
      <CourseWizard />
    </RoleGuard>
  );
}
