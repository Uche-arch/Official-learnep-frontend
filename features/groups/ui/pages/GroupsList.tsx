"use client";

import { useCallback, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { formatDistanceToNow, parseISO } from "date-fns";
import { ROUTES } from "@/lib/constants/routes";
import { useAuthData } from "@/features/auth/hooks/useAuthData";
import { accessControl } from "@/features/auth/lib/accessControl";
import { useRemoveGroup } from "@/features/groups/hooks/useGroup";
import { useUserStore } from "@/features/users/stores/userStore";
import { useGroupStore } from "@/features/groups/stores/groupStore";
import Pagination from "@/components/elements/Pagination";

export default function GroupsList() {
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState<number>(6);
  const [selectedGroups, setSelectedGroups] = useState<string[]>([]);
  
  const router = useRouter();
  
  const { viewAsRole } = useAuthData();
  
  const { currentUser: user } = useUserStore();
  const role = user?.roleName ?? null;
  const permissions = useMemo(() => user?.permissions ?? [], [user]);
  
  const groupsMap = useGroupStore((state) => state.groups);
  const groups = useMemo(() => Array.from(groupsMap.values()), [groupsMap]);
  
  const { mutate: deleteGroup } = useRemoveGroup();
  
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
  const handleNewGroupClick = () =>
    router.push(ROUTES.DASHBOARD.GROUPS.NEW_GROUP);
  
  // Handle edit a Group
  const handleEditGroupClick = (groupId: string) =>
    router.push(ROUTES.DASHBOARD.GROUPS.EDIT_GROUP(groupId));
  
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
  
  // Handle deleting a group
  const handleDeleteGroup = (groupId: string) => {
    deleteGroup(groupId);
  };
  
  // Check Access
  const canSee = accessControl(['admin', 'instructor'], [], viewAsRole, permissions);
  const canDelete = accessControl(['admin'], [], role, permissions);
  
  return (
    <div className="row gx-5 gx-xl-10">
      <div className="col-xl-12">
        <div className="card mb-5 mb-xl-8">
          
          {/* Card Header */}
          <div className="card-header border-0 pt-4 pb-4">
            <h3 className="card-title align-items-start flex-column">
              <span className="card-label fw-bold fs-3 mb-1">Groups</span>
              <span className="text-muted mt-1 fw-semibold fs-7">
                {groups.length === 0
                  ? "0 groups"
                  : groups.length === 1
                    ? "1 group"
                    : groups.length > 50
                      ? `Over ${groups.length} groups`
                      : `${groups.length} groups`}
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
                <button type="button" className="btn theme-primary-button ms-lg-8" onClick={handleNewGroupClick}>
                  <i className="ki-duotone ki-plus fs-1 text-light"></i>
                  New Group
                </button>
              }
            </div>
          </div>
          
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
                        <th className="min-w-70px fs-6">Instructors</th>
                        <th className="min-w-70px fs-6">Created</th>
                        <th className="min-w-70px fs-6">Status</th>
                        <th className="min-w-70px fs-6 text-end">Actions</th>
                      </tr>
                    </thead>
                    
                    <tbody>
                      {paginatedGroups.map((group, index) => {
                        const createdAt = group.createdAt
                          ? formatDistanceToNow(parseISO(group.createdAt), { addSuffix: true })
                          : "-";
                        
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
                                {}
                              </span>
                            </td>
                            <td>
                              <span className="text-gray-900 fw-bold fs-6">
                                {createdAt}
                              </span>
                            </td>
                            <td>
                              <span className={`badge fs-6 badge-light-${group.status === 'open' ? 'success' : 'danger'}`}>
                                {group.status}
                              </span>
                            </td>
                            <td className="text-end">
                              <a
                                href="#"
                                className="btn btn-icon btn-bg-light btn-active-color-primary btn-sm me-1"
                              >
                                <i className="ki-duotone ki-switch fs-2">
                                  <span className="path1"></span>
                                  <span className="path2"></span>
                                </i>
                              </a>
                              
                              <button
                                type="button"
                                className="btn btn-icon btn-bg-light btn-active-color-primary btn-sm me-1"
                                onClick={() => handleEditGroupClick(group.id)}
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
                                  onClick={() => handleDeleteGroup(group.id)}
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
                <h3 className="text-gray-800 fs-2">No Groups</h3>
                <p className="text-muted fs-5">Please add a new group</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
