"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { formatDistanceToNow, parseISO } from "date-fns";
import { ROUTES } from "@/lib/constants/routes";
import { useRouter } from "next/navigation";
import { useAuthData } from "@/features/auth/hooks/useAuthData";
import { accessControl } from "@/features/auth/lib/accessControl";
import { useLoadAllCourses } from "@/features/courses/hooks/useCourse";
import { useCourseStore } from "@/features/courses/stores/courseStore";
import toTitleCase from "@/lib/utils/toTitleCase";
import Pagination from "@/components/elements/Pagination";

export default function CoursesList() {
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState<number>(6);
  const [selectedCourses, setSelectedCourses] = useState<string[]>([]);
  
  const router = useRouter();
  
  const { user } = useAuthData();
  const role = user?.role ?? null;
  const permissions = useMemo(() => user?.permissions ?? [], [user]);
  
  const { refetch } = useLoadAllCourses();
  const coursesMap = useCourseStore((state) => state.courses);
  const courses = useMemo(() => Array.from(coursesMap.values()), [coursesMap]);
  
  // Refetch courses
  useEffect(() => {
    if (!courses) {
      refetch();
    }
  }, [courses, refetch]);
  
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
  
  const handleNewCourseClick = () =>
    router.push(ROUTES.DASHBOARD.ACTIVITIES.COURSES.NEW_COURSE);
  
  const handleCourseClick = (courseId: string) =>
    router.push(ROUTES.DASHBOARD.ACTIVITIES.COURSES.CREATE_COURSE_CONTENT(courseId));
  
  const handleEditCourseClick = (courseId: string) =>
    router.push(ROUTES.DASHBOARD.ACTIVITIES.COURSES.VIEW_COURSE(courseId));
  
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
  
  // Check Access
  const canSeeButton = accessControl(["admin", "instruction"], [], role, permissions);
  const canDeleteCourse = accessControl(["admin"], [], role, permissions);
  
  return (
    <div className="row gx-5 gx-xl-10">
      <div className="col-xl-12">
        <div className="card mb-5 mb-xl-8">
          
          {/* Card Header */}
          <div className="card-header border-0 pt-4 pb-4">
            <h3 className="card-title align-items-start flex-column">
              <span className="card-label fw-bold fs-3 mb-1">Courses</span>
              <span className="text-muted mt-1 fw-semibold fs-7">
                {courses.length === 0
                  ? "0 courses"
                  : courses.length === 1
                    ? "1 course"
                    : courses.length > 50
                      ? `Over ${courses.length} courses`
                      : `${courses.length} courses`}
              </span>
            </h3>
            
            <div className="card-toolbar">
              <button type="button" className="btn theme-tertiary-button">
                <i className="ki-duotone ki-filter fs-2">
                  <span className="path1"></span>
                  <span className="path2"></span>
                </i>
                Filter
              </button>
              
              {canSeeButton &&
                <button type="button" className="btn theme-primary-button  ms-8" onClick={handleNewCourseClick}>
                  <i className="ki-duotone ki-plus fs-1 text-light"></i>
                  New Course
                </button>
              }
            </div>
          </div>
          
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
                        <th className="min-w-100px fs-6">Group(s)</th>
                        <th className="min-w-70px fs-6">Code</th>
                        <th className="min-w-70px fs-6">Price</th>
                        <th className="min-w-70px fs-6">Updated</th>
                        <th className="min-w-70px fs-6">Status</th>
                        <th className="min-w-70px fs-6 text-end">Actions</th>
                      </tr>
                    </thead>
                    
                    <tbody>
                      {paginatedCourses.map((course, index) => {
                        const updatedAt = formatDistanceToNow(parseISO(course.updatedAt), { addSuffix: true });
                        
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
                              <span className="text-gray-900 fw-bold fs-6">
                                {toTitleCase(course.title)}
                              </span>
                            </td>
                            <td>
                              <span className="text-gray-900 text-capitalize fw-bold d-block fs-6">
                                {
                                  Array.isArray(course.groupTitles) && course.groupTitles.length > 0
                                    ? course.groupTitles.join(" | ")
                                    : "-"
                                }
                              </span>
                            </td>
                            <td>
                              <span className="text-gray-900 fw-bold d-block fs-6">{course.code}</span>
                            </td>
                            <td>
                              <span className="text-gray-900 fw-bold d-block fs-6">{course.price}</span>
                            </td>
                            <td>
                              <span className="text-gray-900 fw-bold fs-6">{updatedAt}</span>
                            </td>
                            <td>
                              <span className={`badge fs-6 badge-light-${course.status === "open" ? "success" : "danger"}`}>
                                {course.status}
                              </span>
                            </td>
                            
                            <td className="text-end">
                              <button
                                type="button"
                                className="btn btn-icon btn-bg-light btn-active-color-primary btn-sm me-1"
                                onClick={() => handleCourseClick(course.id)}
                              >
                                <i className="ki-duotone ki-switch fs-2">
                                  <span className="path1"></span>
                                  <span className="path2"></span>
                                </i>
                              </button>
                              
                              <button
                                type="button"
                                className="btn btn-icon btn-bg-light btn-active-color-primary btn-sm me-1"
                                onClick={() => handleEditCourseClick(course.id)}
                              >
                                <i className="ki-duotone ki-pencil fs-2">
                                  <span className="path1"></span>
                                  <span className="path2"></span>
                                </i>
                              </button>
                              
                              {canSeeButton || canDeleteCourse && (
                                <a href="#" className="btn btn-icon btn-bg-light btn-active-color-primary btn-sm">
                                  <i className="ki-duotone ki-trash fs-2">
                                    <span className="path1"></span>
                                    <span className="path2"></span>
                                    <span className="path3"></span>
                                    <span className="path4"></span>
                                    <span className="path5"></span>
                                  </i>
                                </a>
                              )}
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
    </div>
  );
};
