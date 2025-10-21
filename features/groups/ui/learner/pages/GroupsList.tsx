"use client";

import { useCallback, useMemo, useState } from "react";
import { useGroupStore } from "@/features/groups/stores/groupStore";
import Pagination from "@/components/elements/Pagination";

export default function LearnerGroupsList() {
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState<number>(6);
  const [selectedGroups, setSelectedGroups] = useState<string[]>([]);
  
  const groupsMap = useGroupStore((state) => state.groups);
  const groups = useMemo(() => Array.from(groupsMap.values()), [groupsMap]);
  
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
    <div className="row gx-5 gx-xl-10">
      <div className="col-xl-12">
        <div className="card mb-5 mb-xl-8">
          {/* Card Header */}
          <div className="card-header border-0 pt-4 pb-4">
            <h3 className="card-title align-items-start flex-column">
              <span className="card-label fw-bold fs-3 mb-1">My Groups</span>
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
              
              <button type="button" className="btn theme-primary-button ms-lg-8">
                <i className="ki-duotone ki-plus fs-1 text-light"></i>
                Join Group
              </button>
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
                      <th className="min-w-70px fs-6">Description</th>
                      <th className="min-w-70px fs-6">Code</th>
                      <th className="min-w-70px fs-6">Status</th>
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
                              {group.description}
                            </span>
                          </td>
                          <td>
                            <span className="text-gray-900 fw-bold fs-6">
                              {group.code}
                            </span>
                          </td>
                          <td>
                            <span className={`badge fs-6 badge-light-${group.status === 'open' ? 'success' : 'danger'}`}>
                              {group.status}
                            </span>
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
                <h3 className="text-gray-800 fs-2">No Groups</h3>
                <p className="text-muted fs-5">Please join a group</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
