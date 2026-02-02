"use client";

import RoleGuard from "@/app/guards/RoleGuard";
import CourseSettingsLayout from "@/features/settings/course/ui/CourseSettingsLayout";

export default function CourseSettings() {
  return (
    <RoleGuard requiredRoles={['admin', 'instructor']}>
      <CourseSettingsLayout />
    </RoleGuard>
  );
};
