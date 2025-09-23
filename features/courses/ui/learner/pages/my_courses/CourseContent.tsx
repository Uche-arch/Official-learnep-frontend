"use client";

import { useEffect } from "react";
import { useRequiredParams } from "@/lib/utils/useRequiredParams";
import { useLoadCourseModules } from "@/features/courses/hooks/useModule";
import { useModuleStore } from "@/features/courses/stores/moduleStore";
import { useCourseStore } from "@/features/courses/stores/courseStore";
import CourseOutcomes from "@/features/courses/ui/learner/pages/shared/CourseOutcomes";
import CourseRequirements from "@/features/courses/ui/learner/pages/shared/CourseRequirements";
import ModuleListAndContent from "@/features/courses/ui/learner/pages/shared/ModuleListAndContent";

export default function CourseContent() {
  const { courseId } = useRequiredParams("courseId");
  const course = useCourseStore((state) => state.getCourseById(courseId));
  
  const { refetch } = useLoadCourseModules(courseId);
  const modules = useModuleStore((state) => state.getModulesForCourse(courseId));
  
  // Refetch modules
  useEffect(() => {
    if (!modules) {
      refetch().then();
    }
  }, [modules, refetch]);
  
  return (
    <div className="col-12">
      <div className="row m-0">
        <div className="col-lg-7 ps-0">
          <div className="card">
            <div className="card-body">
              <div>
                <h5 className="fw-semibold fs-2 m-0">Course Content</h5>
                <p className="text-muted fw-semibold fs-4 m-0">
                  {modules?.length}&nbsp;
                  {modules && modules.length > 1 ? "Modules" : "Module" }
                </p>
              </div>
              
              {/* Course Modules */}
              <div className="mt-6">
                <ModuleListAndContent modules={modules || []} />
              </div>
              
              <div className="d-flex flex-grow-1 h-50px"></div>
              
              {/* Bottom Button */}
              <div className="text-center mt-4">
                <button className="btn btn-success fs-4 px-10 py-3 rounded-1">
                  Start
                </button>
              </div>
            </div>
          </div>
        </div>
        
        {/* Requirements and Outcomes */}
        <div className="col-lg-5 pe-0">
          {/* Requirements */}
          <CourseRequirements course={course!} />
          
          {/* Outcomes */}
          <CourseOutcomes course={course!} />
        </div>
      </div>
    </div>
  );
};
