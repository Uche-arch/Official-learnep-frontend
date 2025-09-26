"use client";

import ModuleProvider from "@/features/courses/modules/providers/ModuleProvider";
import ModuleListAndContent from "@/features/courses/modules/ui/pages/ModuleListAndContent";

export default function CreateCourseContentLayout() {
  return (
    <ModuleProvider>
      <ModuleListAndContent />
    </ModuleProvider>
  );
};
