"use client";

import { useParams } from "next/navigation";
import { useCourseStore } from "@/features/courses/stores/courseStore";
import Overview from "@/features/reports/courses/Overview";
import ReportLayout from "@/features/reports/shared/ReportLayout";
import courseImage from "@/public/assets/media/images/courseImage.jpg";

export default function CourseReportLayout() {
  const params = useParams();
  const courseId = params.courseId as string;
  
  const getCourseById = useCourseStore((state) => state.getCourseById);
  const course = getCourseById(courseId);
  
  return (
    <>
      <ReportLayout
        title={course ? course.title : "Unidentified Course"}
        image={courseImage.src}
        description="This group is all about those who are interested in learning to use python programming
                            as their transforming tool to provide solutions to problems."
        storageKey="course-report-tab"
        stats={[
          { label: "Completion Rate", value: "70", trend: "up", suffix: "%" },
          { label: "Completed Courses", value: "20", trend: "down" },
          { label: "Courses in progress", value: "12", trend: "up", },
          { label: "Courses paused", value: "15", trend: "up", },
          { label: "Training Time", value: "0h 0m", trend: "up", },
        ]}
        tabs={[
          { key: "overview", label: "Overview", component: <Overview /> },
          { key: "users", label: "Users", component: <div>Space for users</div> },
          { key: "activities", label: "Activities", component: <div>Space for activities</div> },
          { key: "files", label: "Files", component: <div>Space for files</div> },
          { key: "timeline", label: "Timeline", component: <div>Space for timeline</div> },
        ]}
      />
    </>
  );
}
