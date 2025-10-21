"use client";

import { useAuthData } from "@/features/auth/hooks/useAuthData";
import {useCallback, useEffect, useMemo, useState} from "react";
import { ROUTES } from "@/lib/constants/routes";
import { useAssignmentStore } from "@/features/assignments/stores/assignmentStore";
import { useRouter } from "next/navigation";
import { formatDistanceToNow, parseISO } from "date-fns";
import { accessControl} from "@/features/auth/lib/accessControl";
import { useLoadAllAssignments, useRemoveAssignment } from "@/features/assignments/hooks/useAssignment";
import toTitleCase from "@/lib/utils/toTitleCase";
import Pagination from "@/components/elements/Pagination";

export default function Assignments() {
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState<number>(6);
  const [selectedAssignments, setSelectedAssignments] = useState<string[]>([]);
  
  const router = useRouter();
  
  const { user, viewAsRole } = useAuthData();
  const role = user?.roleName ?? null;
  const permissions = useMemo(() => user?.permissions ?? [], [user]);
  
  const { mutate: deleteAssignment } = useRemoveAssignment();
  const { refetch } = useLoadAllAssignments();
  
  const assignmentsMap = useAssignmentStore((state) => state.assignments);
  const assignments = useMemo(() => Array.from(assignmentsMap.values()), [assignmentsMap]);
  
  useEffect(() => {
    if (!assignments) refetch();
  }, [assignments, refetch]);
  
  const totalItems = assignments.length || 0;
  
  const totalPages = useMemo(() => {
    return Math.ceil(totalItems / itemsPerPage);
  }, [itemsPerPage, totalItems]);
  
  const paginatedAssignments = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return assignments.slice(startIndex, startIndex + itemsPerPage);
  }, [assignments, currentPage, itemsPerPage]);
  
  // Handle page change
  const handlePageChange = useCallback((newPage: number) => {
    setCurrentPage(newPage);
  }, []);
  
  // Handle changing of number items per page
  const handleItemsPerPageChange = useCallback((newItemsPerPage: number) => {
    setItemsPerPage(newItemsPerPage);
    setCurrentPage(1);
  }, []);
  
  // Navigate to a new Assignment page
  const handleNewAssignmentClick = () =>
    router.push(ROUTES.DASHBOARD.ACTIVITIES.ASSIGNMENTS.NEW_ASSIGNMENT);
  
  // Navigate to assignment question
  const handleViewAssignmentClick = (id: string) =>
    router.push(ROUTES.DASHBOARD.ACTIVITIES.ASSIGNMENTS.CREATE_ASSIGNMENT_QUESTION(id));
  
  const handleEditAssignmentClick = (id: string) =>
    router.push(ROUTES.DASHBOARD.ACTIVITIES.ASSIGNMENTS.VIEW_ASSIGNMENT(id));
  
  // Handle selecting all assignments
  const handleSelectAll = () => {
    if (selectedAssignments.length === assignments.length) {
      setSelectedAssignments([]);
    } else {
      setSelectedAssignments(assignments.map(assignment => assignment.id));
    }
  };
  
  // Handle selecting an assignment
  const handleSelectAssignment = (assignmentId: string) => {
    setSelectedAssignments(prev =>
      prev.includes(assignmentId)
        ? prev.filter(id => id !== assignmentId)
        : [...prev, assignmentId]
    );
  };
  
  // Handle deleting an assignment
  const handleDeleteAssignment = (assignmentId: string) => {
    deleteAssignment(assignmentId);
  };
  
  // Check access
  const canSee = accessControl(['admin', 'instructor'], [], viewAsRole, permissions);
  const canDelete = accessControl(['admin'], [], role, permissions);
  
  return (
    <div className="col-xl-12">
      <div className="card mb-5 mb-xl-8">
        
        {/* Card Header */}
        <div className="card-header border-0 pt-4 pb-4">
          <h3 className="card-title align-items-start flex-column">
            <span className="card-label fw-bold fs-3 mb-1">
              {viewAsRole === 'learner' ? 'My Assignments' : 'Assignments'}
            </span>
            <span className="text-muted mt-1 fw-semibold fs-7">
              {assignments.length === 0
                ? "0 assignments"
                : assignments.length === 1
                  ? "1 assignment"
                  : assignments.length > 50
                    ? `Over ${assignments.length} assignments`
                    : `${assignments.length} assignments`}
            </span>
          </h3>
          
          <div className="card-toolbar">
            <button type="button" className="btn btn-light">
              <i className="ki-duotone ki-filter fs-2">
                <span className="path1"></span>
                <span className="path2"></span>
              </i>
              Filter
            </button>
            
            {canSee &&
              <button
                  type="button"
                  className="btn theme-primary-button ms-lg-8"
                  onClick={handleNewAssignmentClick}
              >
                <i className="ki-duotone ki-plus fs-1 text-light"></i>
                New Assignment
              </button>
            }
          </div>
        </div>
        
        {/* Card Body */}
        <div className="card-body border-top py-3">
          {Array.isArray(assignments) && assignments.length > 0 ? (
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
                            checked={
                              selectedAssignments.length > 0 &&
                              selectedAssignments.length === assignments.length
                            }
                            onChange={handleSelectAll}
                          />
                        </div>
                      </th>
                      <th className="min-w-250px fs-6">Assignment Title</th>
                      <th className="min-w-100px fs-6">Group(s)</th>
                      <th className="min-w-70px fs-6">Duration</th>
                      <th className="min-w-70px fs-6">Due</th>
                      <th className="min-w-70px fs-6">Submissions</th>
                      <th className="min-w-70px fs-6">Status</th>
                      <th className="min-w-70px fs-6 text-end">Actions</th>
                    </tr>
                  </thead>
                  
                  <tbody>
                    {paginatedAssignments.map((assignment, index) => {
                      const dueDate = assignment.dueDate
                        ? formatDistanceToNow(parseISO(assignment.dueDate), { addSuffix: true })
                        : "-";
                      
                      return (
                        <tr key={index}>
                          <td>
                            <div
                              className="form-check form-check-sm form-check-custom form-check-solid">
                              <input
                                className="form-check-input widget-13-check"
                                type="checkbox"
                                checked={selectedAssignments.includes(assignment.id)}
                                onChange={() => handleSelectAssignment(assignment.id)}
                              />
                            </div>
                          </td>
                          <td>
                            <span className="text-gray-900 fw-bold fs-6">
                              {toTitleCase(assignment.title)}
                            </span>
                          </td>
                          <td>
                            <span className="text-gray-900 text-capitalize fw-bold d-block fs-6">
                              {
                                Array.isArray(assignment.groupTitles) && assignment.groupTitles.length > 0
                                  ? assignment.groupTitles.join(" | ")
                                  : "-"
                              }
                            </span>
                          </td>
                          <td>
                            <span className="text-gray-900 fw-bold d-block fs-6">
                              {` ${assignment.duration} minutes`}
                            </span>
                          </td>
                          <td>
                            <span className="text-gray-900 fw-bold d-block fs-6">
                              {dueDate}
                            </span>
                          </td>
                          <td className="text-gray-900 fw-bold fs-6">{`-`}</td>
                          <td>
                            <span className={`badge`}>
                              {`-`}
                            </span>
                          </td>
                          <td className="text-end">
                            <button
                              type="button"
                              className="btn btn-icon btn-bg-light btn-active-color-primary btn-sm me-1"
                              onClick={() => handleViewAssignmentClick(assignment.id)}
                            >
                              <i className="ki-duotone ki-switch fs-2">
                                <span className="path1"></span>
                                <span className="path2"></span>
                              </i>
                            </button>
                            
                            <button
                              type="button"
                              className="btn btn-icon btn-bg-light btn-active-color-primary btn-sm me-1"
                              onClick={() => handleEditAssignmentClick(assignment.id)}
                            >
                              <i className="ki-duotone ki-pencil fs-2">
                                <span className="path1"></span>
                                <span className="path2"></span>
                              </i>
                            </button>
                            
                            {canSee || canDelete && (
                              <button
                                type="button"
                                className="btn btn-icon btn-bg-light btn-active-color-primary btn-sm"
                                onClick={() => handleDeleteAssignment(assignment.id)}
                              >
                                <i className="ki-duotone ki-trash fs-2">
                                  <span className="path1"></span>
                                  <span className="path2"></span>
                                  <span className="path3"></span>
                                  <span className="path4"></span>
                                  <span className="path5"></span>
                                </i>
                              </button>
                            )}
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
              <h3 className="text-gray-800 fs-2">No Assignments</h3>
              <p className="text-muted fs-5">Please create an assignment</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
