"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { formatDistanceToNow, parseISO } from "date-fns";
import { ROUTES } from "@/lib/constants/routes";
import { badgeClassMap } from "@/features/users/lib/config/BadgeClassMap";
import { useUserStore } from "@/features/users/stores/userStore";
import { useAuthData } from "@/features/auth/hooks/useAuthData";
import { accessControl } from "@/features/auth/lib/accessControl";
import { useLoadAllUsers } from "@/features/users/hooks/useUsers";
import Pagination from "@/components/elements/Pagination";

export default function Users() {
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState<number>(6);
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  
  const router = useRouter();
  
  const { user } = useAuthData();
  const { refetch } = useLoadAllUsers();
  
  const role = user?.roleName ?? null;
  const permissions = useMemo(() => user?.permissions ?? [], [user]);
  
  const usersMap = useUserStore((state) => state.users);
  const users = useMemo(() => Array.from(usersMap.values()), [usersMap]);
  
  // Refetch users
  useEffect(() => {
    if (!user) refetch();
  }, [user, refetch]);
  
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
  const handleNewUserClick = () => {
    router.push(ROUTES.DASHBOARD.USERS.NEW_USER);
  };
  
  // Navigate to edit a user
  const handleEditUserClick = (userId: string) => {
    router.push(ROUTES.DASHBOARD.USERS.EDIT_USER(userId));
  };
  
  // Navigate to a single user page
  const handleSingleUser = (id: string) => {
    router.push(ROUTES.DASHBOARD.USERS.SINGLE_USER(id));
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
  
  // Check Access
  const canSeeButton = accessControl(['admin'], [], role, permissions);
  
  return (
    <div className="row gx-5 gx-xl-10">
      <div className="col-xl-12">
        <div className="card mb-5 mb-xl-8">
          <div className="card-header border-0 pt-4 pb-4">
            <h3 className="card-title align-items-start flex-column">
              <span className="card-label fw-bold fs-3 mb-1">Users</span>
              <span className="text-muted mt-1 fw-semibold fs-7">
                {users.length === 0
                  ? "0 users"
                  : users.length === 1
                    ? "1 user"
                    : users.length > 50
                      ? `Over ${users.length} users`
                      : `${users.length} users`}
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
              
              {canSeeButton && (
                <button type="button" className="btn theme-primary-button ms-8" onClick={handleNewUserClick}>
                  <i className="ki-duotone ki-plus fs-1 text-light"></i>
                  New User
                </button>
              )}
            </div>
          </div>
          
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
                        <th className="min-w-150px fs-6">Email</th>
                        <th className="min-w-70px fs-6">User Type</th>
                        <th className="min-w-70px fs-6">Group(s)</th>
                        <th className="min-w-70px fs-6">Registered</th>
                        <th className="min-w-70px fs-6">Last Login</th>
                        <th className="min-w-70px fs-6 text-end">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {paginatedUsers.map((user) => {
                        const userType = user.roleName?.toLowerCase();
                        const badgeClass = badgeClassMap[userType];
                        
                        const registered = user.registered
                          ? formatDistanceToNow(parseISO(user.registered), { addSuffix: true })
                          : "-";
                        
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
                              <span className="text-gray-900 fw-bold fs-6 text-capitalize">
                                {user.fullname || "-"}
                              </span>
                            </td>
                            <td>
                              <span className="text-gray-900 fw-bold fs-6">{user.email}</span>
                            </td>
                            <td>
                              <span className={`badge ${badgeClass} fs-6`}>{user.roleName}</span>
                            </td>
                            <td>
                              <span className="text-gray-900 fw-bold fs-6 text-capitalize">
                                {
                                  Array.isArray(user.groupTitles) && user.groupTitles.length > 0
                                    ? user.groupTitles.join(" | ")
                                    : "-"
                                }
                              </span>
                            </td>
                            <td>
                              <span className="text-gray-900 fw-bold fs-6">{registered}</span>
                            </td>
                            <td>
                              <span className="text-gray-900 fw-bold fs-6">{lastLogin}</span>
                            </td>
                            
                            <td className="text-end">
                              <button
                                type="button"
                                className="btn btn-icon btn-bg-light btn-active-color-primary btn-sm me-1"
                                onClick={() => handleSingleUser(user.id)}
                              >
                                <i className="ki-duotone ki-switch fs-2">
                                  <span className="path1"></span>
                                  <span className="path2"></span>
                                </i>
                              </button>
                              
                              <button
                                type="button"
                                className="btn btn-icon btn-bg-light btn-active-color-primary btn-sm me-1"
                                onClick={() => handleEditUserClick(user.id)}
                              >
                                <i className="ki-duotone ki-pencil fs-2">
                                  <span className="path1"></span>
                                  <span className="path2"></span>
                                </i>
                              </button>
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
    </div>
  );
};
