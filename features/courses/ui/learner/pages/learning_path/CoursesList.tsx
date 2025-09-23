"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ProgressBar } from "react-bootstrap";
import { ROUTES } from "@/lib/constants/routes";
import { useCourseStore } from "@/features/courses/stores/courseStore";
import Pagination from "@/features/courses/ui/learner/elements/Pagination";
import courseImage from "@/public/assets/media/images/courseImage.jpg"

export default function LearningPathCourses() {
  const itemsPerPage = 12;
  const [currentPage, setCurrentPage] = useState(1);
  
  const progress = {
    id: crypto.randomUUID(),
    value: 68,
  };
  
  const router = useRouter();
  
  const coursesMap = useCourseStore((state) => state.courses);
  const courses = useMemo(() => Array.from(coursesMap.values()), [coursesMap]);
  
  const totalCourses = courses.length;
  
  const paginatedCourses = courses.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );
  
  // Handle single course click
  const handleViewCourseClick = (id: string) =>
    router.push(ROUTES.DASHBOARD.ACTIVITIES.COURSES.VIEW_LEARNING_PATH_COURSE(id));
  
  return (
    <div>
      <div className="col-12">
        <div className="row d-flex align-items-stretch">
          {paginatedCourses.length > 0 ? (
            paginatedCourses.map((course) => (
              <div key={course.id} className="col-md-3 mb-6 d-flex">
                <div className="card rounded-1 flex-grow-1">
                  <div className="card-body p-0">
                    <div className="row">
                      <div className="col-12">
                        <div
                          style={{
                            backgroundImage: `url(${courseImage})`,
                            backgroundSize: "cover",
                            backgroundPosition: "center",
                            backgroundRepeat: "no-repeat",
                            width: "100%",
                            height: "180px",
                            borderRadius: "5px 5px 0 0",
                          }}
                        ></div>
                        
                        <div className="p-4">
                          <div className="fs-4 fw-bold">
                            {course.title}
                          </div>
                          <div className="d-flex gap-4 align-items-center justify-content-between text-muted fs-5 mt-2">
                            <span className="mr-5">
                              in&nbsp;
                                <span className="text-capitalize">{course.groupTitles?.join(", ")}</span>
                              &nbsp;{course.groupTitles.length > 1 ? 'Groups' : 'Group'}
                            </span>
                            <span>{`0/0`}</span>
                          </div>
                          
                          <div className="d-flex flex-column align-items-center mt-8">
                            <div className="d-flex flex-row align-items-center justify-content-between fs-6 text-muted w-100">
                              <span>{progress.value}%</span>
                              <span>Progress</span>
                            </div>
                            <div className="w-100 mt-1">
                              <ProgressBar
                                now={progress.value}
                                className="inner-rounded-progress"
                              />
                            </div>
                          </div>
                          
                          <div className="mt-6 text-end">
                            <button
                              type="button"
                              className="btn btn-sm btn-success rounded-1"
                              style={{ width: "85px" }}
                              onClick={() => handleViewCourseClick(course.id)}
                            >
                              {progress.value === 100
                                ? "Retake" : progress.value > 0
                                  ? "Resume" : "Preview"
                              }
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center fs-4 fw-bold text-muted">
              No courses available
            </div>
          )}
        </div>
      </div>
      
      {totalCourses > itemsPerPage && (
        <Pagination
          currentPage={currentPage}
          totalItems={totalCourses}
          itemsPerPage={itemsPerPage}
          onPageChange={(page) => setCurrentPage(page)}
        />
      )}
    </div>
  );
};
