"use client";

import { useAuthData } from "@/features/auth/hooks/useAuthData";
import { useMemo } from "react";
import { accessControl } from "@/features/auth/lib/accessControl";
import CourseSettings from "@/features/settings/course/ui/CourseSettings";

export default function CourseSettingsLayout() {
  const { user, viewAsRole } = useAuthData();
  const permissions = useMemo(() => user?.permissions ?? [], [user]);
  
  const adminInstructor = accessControl(["admin", 'instructor'], [], viewAsRole, permissions);
  
  return (
    <>
      {adminInstructor &&
        (
          <CourseSettings />
        )
      }
    </>
  );
}
