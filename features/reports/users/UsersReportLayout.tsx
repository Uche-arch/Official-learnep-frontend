"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { formatDistanceToNow, parseISO } from "date-fns";
import { ROUTES } from "@/lib/constants/routes";
import { useUserStore } from "@/features/users/stores/userStore";
import { badgeClassMap } from "@/features/users/lib/config/BadgeClassMap";
import { useAuthData } from "@/features/auth/hooks/useAuthData";
import Pagination from "@/components/elements/Pagination";
import ReportLayout from "@/features/reports/shared/ReportLayout";

export default function UsersReportLayout() {
  const { organization } = useAuthData();
  
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState<number>(6);
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  
  const router = useRouter();
  
  const usersMap = useUserStore((state) => state.users)
  const users = useMemo(() => Array.from(usersMap.values()), [usersMap]);
  
  const totalItems = users.length || 0;
  
  const totalPages = useMemo(() => {
    return Math.ceil(totalItems / itemsPerPage);
  }, [itemsPerPage, totalItems]);
  
  const paginatedUsers = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    
    return users.slice(startIndex, startIndex + itemsPerPage);
  }, [users, currentPage, itemsPerPage]);
  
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
  
  // Navigate to the New User Page
  const handleViewUserClick = (id: string) => {
    router.push(ROUTES.DASHBOARD.REPORT.USERS.VIEW_USERS(id));
  };
  
  const handleSelectAll = () => {
    if (selectedUsers.length === users.length) {
      setSelectedUsers([]);
    } else {
      setSelectedUsers(users.map(user => user.id));
    }
  };
  
  const handleSelectUser = useCallback((userId: string) => {
    setSelectedUsers(prev =>
      prev.includes(userId)
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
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
          <div className="card-body border-top py-3">
            {Array.isArray(users) && users.length > 0 ? (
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
                              checked={selectedUsers.length > 0 && selectedUsers.length === users.length}
                              onChange={handleSelectAll}
                            />
                          </div>
                        </th>
                        <th className="min-w-200px fs-6">Names</th>
                        <th className="min-w-70px fs-6">User Type</th>
                        <th className="min-w-70px fs-6">Last Login</th>
                        <th className="min-w-70px fs-6">Completed Courses</th>
                        <th className="min-w-70px fs-6 text-end">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {paginatedUsers.map((user) => {
                        const userType = user.roleName?.toLowerCase();
                        const badgeClass = badgeClassMap[userType];
                        
                        const lastLogin = user.lastLogin
                          ? formatDistanceToNow(parseISO(user.lastLogin), { addSuffix: true })
                          : "-";
                        
                        return (
                          <tr key={user.id}>
                            <td>
                              <div className="form-check form-check-sm form-check-custom form-check-solid">
                                <input
                                  className="form-check-input widget-13-check"
                                  type="checkbox"
                                  checked={selectedUsers.includes(user.id)}
                                  onChange={() => handleSelectUser(user.id)}
                                />
                              </div>
                            </td>
                            <td>
                              <span className="text-gray-900 fw-bold fs-6">{user.fullname}</span>
                            </td>
                            <td>
                              <span className={`badge ${badgeClass} fs-6`}>{user.roleName}</span>
                            </td>
                            <td>
                              <span className="text-gray-900 fw-bold fs-6">{lastLogin}</span>
                            </td>
                            <td>
                              <span className="text-gray-900 fw-bold fs-6">{`0/0`}</span>
                            </td>
                            
                            <td className="text-end">
                              <button
                                type="button"
                                className="btn btn-icon btn-bg-light btn-active-color-primary btn-sm me-1"
                                onClick={() => handleViewUserClick(user.id)}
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
                <h3 className="text-gray-800 fs-2">No Users</h3>
                <p className="text-muted fs-5">Please add a new user</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
