"use client";

import CoursesLayout from "@/features/courses/ui/learner/pages/CoursesLayout";
import Catalog from "@/features/courses/ui/learner/pages/catalog/CoursesList";
import MyCourses from "@/features/courses/ui/learner/pages/my_courses/CoursesList";
import LearningPath from "@/features/courses/ui/learner/pages/learning_path/LearningPath";

export default function CoursesListLayout() {
  return (
    <div className="row gx-5 gx-xl-10">
      <CoursesLayout
        storageKey="courses-list-tab"
        stats={[
          { label: "Completion Rate", value: "70", trend: "up", suffix: "%" },
          { label: "Completed Courses", value: "20", trend: "down" },
          { label: "Courses in progress", value: "12", trend: "up", },
          { label: "Courses paused", value: "15", trend: "up", },
          { label: "Training Time", value: "0h 0m", trend: "up", },
        ]}
        tabs={[
          { key: "myCourses", label: "My Courses", component: <MyCourses /> },
          { key: "catalog", label: "Catalog", component: <Catalog /> },
          { key: "learningPath", label: "Learning Path", component: <LearningPath /> },
        ]}
      />
    </div>
  );
};
