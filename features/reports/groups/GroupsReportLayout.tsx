"use client";

import { useCallback, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ROUTES } from "@/lib/constants/routes";
import { useGroupStore } from "@/features/groups/stores/groupStore";
import { useAuthData } from "@/features/auth/hooks/useAuthData";
import Pagination from "@/components/elements/Pagination";
import ReportLayout from "@/features/reports/shared/ReportLayout";

export default function GroupsReportLayout() {
  const { organization } = useAuthData();
  
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState<number>(6);
  const [selectedGroups, setSelectedGroups] = useState<string[]>([]);
  
  const router = useRouter();
  
  const loadAllGroups = useGroupStore((state) => state.loadAllGroups);
  const groups = loadAllGroups();
  
  const totalItems = groups.length || 0;
  
  const totalPages = useMemo(() => {
    return Math.ceil(totalItems / itemsPerPage);
  }, [itemsPerPage, totalItems]);
  
  const paginatedGroups = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return groups.slice(startIndex, startIndex + itemsPerPage);
  }, [groups, currentPage, itemsPerPage]);
  
  // Handle page change
  const handlePageChange = useCallback((newPage: number) => {
    setCurrentPage(newPage);
  }, []);
  
  // Handle changing of number items per page
  const handleItemsPerPageChange = useCallback((newItemsPerPage: number) => {
    setItemsPerPage(newItemsPerPage);
    setCurrentPage(1);
  }, []);
  
  // Navigate to the New Group page
  const handleViewGroupClick = (id: string) =>
    router.push(ROUTES.DASHBOARD.REPORT.GROUPS.VIEW_GROUP(id));
  
  // Handle selecting all groups
  const handleSelectAll = () => {
    if (selectedGroups.length === groups.length) {
      setSelectedGroups([]);
    } else {
      setSelectedGroups(groups.map(group => group.id));
    }
  };
  
  // Handle selecting a group
  const handleSelectGroup = (groupId: string) => {
    setSelectedGroups(prev =>
      prev.includes(groupId)
        ? prev.filter(id => id !== groupId)
        : [...prev, groupId]
    );
  };
  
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
      
      <div className="col-xl-12 mt-8">
        <div className="card mb-5 mb-xl-8">
          {/* Card Body */}
          <div className="card-body border-top py-3">
            {Array.isArray(groups) && groups.length > 0 ? (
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
                                selectedGroups.length > 0 &&
                                selectedGroups.length === groups.length
                              }
                              onChange={handleSelectAll}
                            />
                          </div>
                        </th>
                        <th className="min-w-250px fs-6">Group Title</th>
                        <th className="min-w-70px fs-6">Size</th>
                        <th className="min-w-70px fs-6">Code</th>
                        <th className="min-w-70px fs-6">Users</th>
                        <th className="min-w-70px fs-6">Completion Rate</th>
                        <th className="min-w-70px fs-6 text-end">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {paginatedGroups.map((group, index) => {
                        return (
                          <tr key={index}>
                            <td>
                              <div className="form-check form-check-sm form-check-custom form-check-solid">
                                <input
                                  className="form-check-input widget-13-check"
                                  type="checkbox"
                                  checked={selectedGroups.includes(group.id)}
                                  onChange={() => handleSelectGroup(group.id)}
                                />
                              </div>
                            </td>
                            <td>
                              <span className="text-gray-900 fw-bold fs-6 cursor-pointer">
                                {group.title}
                              </span>
                            </td>
                            <td>
                              <span className="text-gray-900 fw-bold fs-6">
                                {group.usersCount}
                              </span>
                            </td>
                            <td>
                              <span className="text-gray-900 fw-bold fs-6">
                                {group.code}
                              </span>
                            </td>
                            <td>
                              <span className="text-gray-900 fw-bold fs-6">
                                {"-"}
                              </span>
                            </td>
                            <td>
                              <span className="text-gray-900 fw-bold fs-6">
                                {"-"}
                              </span>
                            </td>
                            
                            <td className="text-end">
                              <button
                                className="btn btn-icon btn-bg-light btn-active-color-primary btn-sm me-1"
                                onClick={() => handleViewGroupClick(group.id)}
                              >
                                <i className="ki-duotone ki-switch fs-2">
                                  <span className="path1"></span>
                                  <span className="path2"></span>
                                </i>
                              </button>
                              <a
                                href="#"
                                className="btn btn-icon btn-bg-light btn-active-color-primary btn-sm me-1"
                              >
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
                <h3 className="text-gray-800 fs-2">No Groups</h3>
                <p className="text-muted fs-5">Please add a new group</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
