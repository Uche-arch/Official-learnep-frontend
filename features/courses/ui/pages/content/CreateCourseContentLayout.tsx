"use client";

import ModuleProvider from "@/features/courses/context/ModuleProvider";
import ModuleListAndContent from "@/features/courses/ui/pages/content/ModuleListAndContent";

export default function CreateCourseContentLayout() {
  return (
    <ModuleProvider>
      <ModuleListAndContent />
    </ModuleProvider>
  );
};
