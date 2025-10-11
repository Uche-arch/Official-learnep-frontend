"use client";

import RoleGuard from "@/app/guards/RoleGuard";
import Courses from "@/features/courses/ui/pages/Courses";
import CoursesListLayout from "@/features/courses/ui/learner/pages/CoursesListLayout";

export default function AllCoursesList() {
  return (
    <RoleGuard
      requiredRoles={["admin", "instructor", "learner"]}
      roleMap={{
        admin: <Courses />,
        instructor: <Courses />,
        learner: <CoursesListLayout />,
      }}
    />
  );
};
