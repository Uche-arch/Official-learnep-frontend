"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { formatDistanceToNow, parseISO } from "date-fns";
import { useUserStore } from "@/features/users/stores/userStore";
import { useGetUserCourses } from "@/features/users/hooks/useUsers";
import toTitleCase from "@/lib/utils/toTitleCase";
import Pagination from "@/components/elements/Pagination";

export default function UserCourses({ userId}: { userId: string }) {
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState<number>(6);
  const [selectedCourses, setSelectedCourses] = useState<string[]>([]);
  
  const { refetch } = useGetUserCourses(userId);
  
  const getUserCourses = useUserStore((state) => state.getUserCourses);
  const storedCourses = getUserCourses(userId);
  
  const userCourses = useMemo(() => {
    return Array.isArray(storedCourses) ? storedCourses : [];
  }, [storedCourses]);
  
  useEffect(() => {
    if (!userCourses) refetch();
  }, [userCourses, refetch]);
  
  const totalItems = userCourses.length || 0;
  
  const totalPages = useMemo(() => {
    return Math.ceil(totalItems / itemsPerPage);
  }, [itemsPerPage, totalItems]);
  
  const paginatedUserCourses = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    
    return userCourses.slice(startIndex, startIndex + itemsPerPage);
  }, [userCourses, currentPage, itemsPerPage]);
  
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
  
  const handleSelectAll = () => {
    if (!userCourses || userCourses.length === 0) {
      return; // Safely return if data is not ready
    }
    
    const allSelected = selectedCourses.length === userCourses.length;
    setSelectedCourses(allSelected ? [] : userCourses.map((course) => course.id));
  };
  
  const handleSelectCourse = useCallback((courseId: string) => {
    setSelectedCourses(prev =>
      prev.includes(courseId)
        ? prev.filter(id => id !== courseId)
        : [...prev, courseId]
    );
  }, []);
  
  return (
    <div className="px-3">
      {Array.isArray(userCourses) && userCourses.length > 0 ? (
        <>
          <div className="table-responsive">
            <table className="table table-row-bordered table-row-gray-100 theme-table-tr align-middle gs-0 gy-5">
              <thead>
              <tr className="fw-bold text-muted">
                <th className="w-25px">
                  <div className="form-check form-check-sm form-check-custom form-check-solid">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      checked={selectedCourses.length > 0 && selectedCourses.length === userCourses.length}
                      onClick={handleSelectAll}
                    />
                  </div>
                </th>
                <th className="min-w-200px fs-6">Course Title</th>
                <th className="min-w-70px fs-6">Code</th>
                <th className="min-w-70px fs-6">Enrolled</th>
                <th className="min-w-70px fs-6">Updated</th>
                <th className="min-w-70px fs-6">Status</th>
                <th className="min-w-70px fs-6">Role</th>
                <th className="min-w-70px fs-6 text-end">Actions</th>
              </tr>
              </thead>
              <tbody>
              {paginatedUserCourses?.map((course) => {
                const enrolledAt = formatDistanceToNow(parseISO(course.enrolledAt), { addSuffix: true });
                const updatedAt = formatDistanceToNow(parseISO(course.updatedAt), { addSuffix: true });
                
                return (
                  <tr key={course.id}>
                    <td>
                      <div className="form-check form-check-sm form-check-custom form-check-solid">
                        <input
                          className="form-check-input widget-13-check"
                          type="checkbox"
                          checked={selectedCourses.includes(course.id)}
                          onClick={() => handleSelectCourse(course.id)}
                        />
                      </div>
                    </td>
                    
                    <td>
                      <span className="text-gray-900 fw-bold fs-6">
                        {toTitleCase(course.title || "")}
                      </span>
                    </td>
                    
                    <td>
                      <span className="text-gray-900 fw-bold d-block fs-6">{course.code}</span>
                    </td>
                    
                    <td>
                      <span className="text-gray-900 fw-bold fs-6">{enrolledAt}</span>
                    </td>
                    
                    <td>
                      <span className="text-gray-900 fw-bold fs-6">{updatedAt}</span>
                    </td>
                    
                    <td>
                      <span className={`badge fs-6 badge-light-${course.status === "open" ? "success" : "danger"}`}>
                        {course.status}
                      </span>
                    </td>
                    
                    <td>
                      <span className="text-gray-900 fw-bold fs-6">{}</span>
                    </td>
                    
                    <td className="text-end">
                      <button
                        type="button"
                        className="btn btn-icon btn-bg-light btn-active-color-primary btn-sm me-1"
                      >
                        <i className="ki-duotone ki-switch fs-2">
                          <span className="path1"></span>
                          <span className="path2"></span>
                        </i>
                      </button>
                      
                      <a href="#" className="btn btn-icon btn-bg-light btn-active-color-primary btn-sm me-1">
                        <i className="ki-duotone ki-pencil fs-2">
                          <span className="path1"></span>
                          <span className="path2"></span>
                        </i>
                      </a>
                    </td>
                  </tr>
                );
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
          <p className="text-muted fs-5">Please enroll in a course</p>
        </div>
      )}
    </div>
  );
};
