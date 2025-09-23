"use client";

import { useRequiredParams } from "@/lib/utils/useRequiredParams";
import { useCourseStore } from "@/features/courses/stores/courseStore";
import CourseLayout from "@/features/courses/ui/learner/pages/CourseLayout";
import CourseContent from "@/features/courses/ui/learner/pages/catalog/CourseContent";
import userImage from "@/public/assets/media/avatars/300-1.jpg";
import courseImage from "@/public/assets/media/images/courseImage.jpg";

export default function MyCoursesCourseLayout() {
  const { courseId } = useRequiredParams("courseId");
  const course = useCourseStore((state) => state.getCourseById(courseId));
  
  return (
    <>
      <CourseLayout
        title={course ? course.title : "Unidentified Course"}
        image={courseImage.src}
        profileImage={userImage.src}
        groups={course ? course.groupTitles : []}
        description={course ? course.description : "No description."}
        storageKey="my-courses-course-list-tab"
        instructor="Paul Walker"
        tabs={[
          { key: "content", label: "Content", component: <CourseContent /> },
          { key: "overview", label: "Overview", component: <div>This is overview page.</div> },
          { key: "q&a", label: "Q & A", component: <div>This is Q & A page</div> },
          { key: "files", label: "Files", component: <div>This is files page.</div> },
          { key: "notes", label: "Notes", component: <div>This is notes page.</div> },
        ]}
      />
    </>
  );
};
