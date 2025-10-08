"use client";

import { useEffect, useMemo } from "react";
import { useParams } from "next/navigation";
import { useLoadCourseModules } from "@/features/courses/modules/hooks/useModule";
import { useModuleStore } from "@/features/courses/modules/stores/moduleStore";
import { useCourseStore } from "@/features/courses/stores/courseStore";
import CourseOutcomes from "@/features/courses/ui/learner/pages/shared/CourseOutcomes";
import CourseRequirements from "@/features/courses/ui/learner/pages/shared/CourseRequirements";
import ModuleListAndContent from "@/features/courses/ui/learner/pages/shared/ModuleListAndContent";

export default function CourseContent() {
  const params = useParams();
  const courseId = params.courseId as string;
  
  const getCourseById = useCourseStore((state) => state.getCourseById);
  const getModulesForCourse = useModuleStore((s) => s.getModulesForCourse);
  
  const course = getCourseById(courseId);
  
  const { data: modulesData, refetch } = useLoadCourseModules(courseId);
  
  const modulesMap = useMemo(() => getModulesForCourse(courseId), [getModulesForCourse, courseId]);
  const modules = useMemo(() => {
    const storeModules = modulesMap ? Array.from(modulesMap.values()) : [];
    return storeModules.length > 0 ? storeModules : modulesData || [];
  }, [modulesMap, modulesData]);
  
  // Refetch modules
  useEffect(() => {
    if (!modules) {
      refetch();
    }
  }, [modules, refetch]);
  
  if (!course) return null;
  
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
          <CourseRequirements course={course} />
          
          {/* Outcomes */}
          <CourseOutcomes course={course} />
        </div>
      </div>
    </div>
  );
};
