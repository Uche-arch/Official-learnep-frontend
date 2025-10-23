"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthData } from "@/features/auth/hooks/useAuthData";
import { ROUTES } from "@/lib/constants/routes";
import { useCourseStore } from "@/features/courses/stores/courseStore";
import Pagination from "@/components/elements/Pagination";
import ReportLayout from "@/features/reports/shared/ReportLayout";

export default function CoursesReportLayout() {
  const { organization } = useAuthData();
  
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState<number>(6);
  const [selectedCourses, setSelectedCourses] = useState<string[]>([]);
  
  const router = useRouter();
  
  const loadAllCourses = useCourseStore((state) => state.loadAllCourses);
  const courses = loadAllCourses();
  
  const totalItems = courses.length || 0;
  
  const totalPages = useMemo(() => {
    return Math.ceil(totalItems / itemsPerPage);
  }, [itemsPerPage, totalItems]);
  
  const paginatedCourses = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return courses.slice(startIndex, startIndex + itemsPerPage);
  }, [courses, currentPage, itemsPerPage]);
  
  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages || 1);
    }
  }, [totalPages, currentPage]);
  
  // Handle page change
  const handlePageChange = (newPage: number) => {
    setCurrentPage(newPage);
  };
  
  // Handle changing of number items per page
  const handleItemsPerPageChange = (newItemsPerPage: number) => {
    setItemsPerPage(newItemsPerPage);
    setCurrentPage(1);
  };
  
  const handleViewCourseClick = (courseId: string) =>
    router.push(ROUTES.DASHBOARD.REPORT.COURSES.VIEW_COURSE(courseId));
  
  const handleSelectAll = () => {
    if (selectedCourses.length === courses.length) {
      setSelectedCourses([]); // Deselect all
    } else {
      setSelectedCourses(courses.map(course => course.id));
    }
  };
  
  const handleSelectCourse = useCallback((courseId: string) => {
    setSelectedCourses(prev =>
      prev.includes(courseId)
        ? prev.filter(id => id !== courseId)
        : [...prev, courseId]
    );
  }, []);
  
  return (
    <>
      <ReportLayout
        title={organization?.name || "Unidentified Company"}
        description="This group is all about those who are interested in learning to use python programming
                            as their transforming tool to provide solutions to problems."
        storageKey=""
        stats={[
          { label: "Completion Rate", value: "70", trend: "up", suffix: "%" },
          { label: "Completed Courses", value: "20", trend: "down" },
          { label: "Courses in progress", value: "12", trend: "up", },
          { label: "Courses paused", value: "15", trend: "up", },
          { label: "Training Time", value: "0h 0m", trend: "up", },
        ]}
        tabs={[]}
      />
      
      <div className="col-xl-12">
        <div className="card mb-5 mb-xl-8">
          {/* Card Body */}
          <div className="card-body border-top py-3">
            {Array.isArray(courses) && courses.length > 0 ? (
              <>
                <div className="table-responsive">
                  <table className="table table-row-bordered table-row-gray-100 theme-table-tr align-middle gs-0 gy-5">
                    <thead>
                      <tr className="fw-bold text-muted">
                        <th className="w-25px">
                          <div className="form-check form-check-sm form-check-custom form-check-solid">
                            <input
                              name="select-courses"
                              className="form-check-input"
                              type="checkbox"
                              checked={selectedCourses.length > 0 && selectedCourses.length === courses.length}
                              onChange={handleSelectAll}
                            />
                          </div>
                        </th>
                        <th className="min-w-250px fs-6">Course Title</th>
                        <th className="min-w-100px fs-6">Category</th>
                        <th className="min-w-70px fs-6">Enrolled Learners</th>
                        <th className="min-w-70px fs-6">Completed Learners</th>
                        <th className="min-w-70px fs-6 text-end">Actions</th>
                      </tr>
                    </thead>
                    
                    <tbody>
                      {paginatedCourses.map((course, index) => {
                        return (
                          <tr key={index}>
                            <td>
                              <div className="form-check form-check-sm form-check-custom form-check-solid">
                                <input
                                  className="form-check-input widget-13-check"
                                  name="select-course"
                                  type="checkbox"
                                  checked={selectedCourses.includes(course.id)}
                                  onChange={() => handleSelectCourse(course.id)}
                                />
                              </div>
                            </td>
                            
                            <td>
                              <span className="text-gray-900 fw-bold fs-6 text-capitalize">
                                {course.title}
                              </span>
                            </td>
                            <td>
                              <span className="text-gray-900 fw-bold d-block fs-6">
                                {course.category}
                              </span>
                            </td>
                            <td>
                              <span className="text-gray-900 fw-bold d-block fs-6">{"-"}</span>
                            </td>
                            <td>
                              <span className="text-gray-900 fw-bold d-block fs-6">{"-"}</span>
                            </td>
                            
                            <td className="text-end">
                              <button
                                className="btn btn-icon btn-bg-light btn-active-color-primary btn-sm me-1"
                                onClick={() => handleViewCourseClick(course.id)}
                              >
                                <i className="ki-duotone ki-switch fs-2">
                                  <span className="path1"></span>
                                  <span className="path2"></span>
                                </i>
                              </button>
                              
                              <button
                                className="btn btn-icon btn-bg-light btn-active-color-primary btn-sm me-1"
                              >
                                <i className="ki-duotone ki-pencil fs-2">
                                  <span className="path1"></span>
                                  <span className="path2"></span>
                                </i>
                              </button>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
                
                {/* Pagination */}
                {totalPages > 1 && (
                  <Pagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    totalItems={totalItems}
                    itemsPerPage={itemsPerPage}
                    onPageChange={handlePageChange}
                    onItemsPerPageChange={handleItemsPerPageChange}
                  />
                )}
              </>
            ) : (
              <div className="text-center py-10">
                <h3 className="text-gray-800 fs-2">No Courses</h3>
                <p className="text-muted fs-5">Please add a new course</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
