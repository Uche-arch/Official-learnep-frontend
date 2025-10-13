import { useCallback, useEffect, useMemo, useState } from "react";
import { formatDistanceToNow, parseISO } from "date-fns";
import { useGetUserGroups } from "@/features/users/hooks/useUsers";
import { useUserStore } from "@/features/users/stores/userStore";
import toTitleCase from "@/lib/utils/toTitleCase";
import Pagination from "@/components/elements/Pagination";

export default function UserGroups({ userId }: { userId: string }) {
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState<number>(6);
  const [selectedGroups, setSelectedGroups] = useState<string[]>([]);
  
  const { refetch } = useGetUserGroups(userId);
  
  const getUserGroups = useUserStore((state) => state.getUserGroups);
  const storedGroups = getUserGroups(userId);
  
  const userGroups = useMemo(() => {
    return Array.isArray(storedGroups) ? storedGroups : [];
  }, [storedGroups]);
  
  useEffect(() => {
    if (!userGroups) refetch();
  }, [userGroups, refetch]);
  
  const totalItems = userGroups.length || 0;
  
  const totalPages = useMemo(() => {
    return Math.ceil(totalItems / itemsPerPage);
  }, [itemsPerPage, totalItems]);
  
  const paginatedUserGroups = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    
    return userGroups.slice(startIndex, startIndex + itemsPerPage);
  }, [userGroups, currentPage, itemsPerPage]);
  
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
    if (!userGroups || userGroups.length === 0) {
      return; // Safely return if data is not ready
    }
    
    const allSelected = selectedGroups.length === userGroups.length;
    setSelectedGroups(allSelected ? [] : userGroups.map((group) => group.id));
  };
  
  const handleSelectGroup = useCallback((groupId: string) => {
    setSelectedGroups(prev =>
      prev.includes(groupId)
        ? prev.filter(id => id !== groupId)
        : [...prev, groupId]
    );
  }, []);
  
  return (
    <div className="px-3">
      {Array.isArray(userGroups) && userGroups.length > 0 ? (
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
                      checked={selectedGroups.length > 0 && selectedGroups.length === userGroups.length}
                      onClick={handleSelectAll}
                    />
                  </div>
                </th>
                <th className="min-w-200px fs-6">Group Title</th>
                <th className="min-w-70px fs-6">Code</th>
                <th className="min-w-70px fs-6">Created</th>
                <th className="min-w-70px fs-6">Updated</th>
                <th className="min-w-70px fs-6">Status</th>
                <th className="min-w-70px fs-6 text-end">Actions</th>
              </tr>
              </thead>
              <tbody>
              {paginatedUserGroups?.map((group) => {
                const enrolledAt = formatDistanceToNow(parseISO(group.createdAt), { addSuffix: true });
                const updatedAt = formatDistanceToNow(parseISO(group.updatedAt), { addSuffix: true });
                
                return (
                  <tr key={group.id}>
                    <td>
                      <div className="form-check form-check-sm form-check-custom form-check-solid">
                        <input
                          className="form-check-input widget-13-check"
                          type="checkbox"
                          checked={selectedGroups.includes(group.id)}
                          onClick={() => handleSelectGroup(group.id)}
                        />
                      </div>
                    </td>
                    
                    <td>
                      <span className="text-gray-900 fw-bold fs-6">
                        {toTitleCase(group.title || "")}
                      </span>
                    </td>
                    
                    <td>
                      <span className="text-gray-900 fw-bold d-block fs-6">{group.code}</span>
                    </td>
                    
                    <td>
                      <span className="text-gray-900 fw-bold fs-6">{enrolledAt}</span>
                    </td>
                    
                    <td>
                      <span className="text-gray-900 fw-bold fs-6">{updatedAt}</span>
                    </td>
                    
                    <td>
                      <span className={`badge fs-6 badge-light-${group.status === "open" ? "success" : "danger"}`}>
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
          <h3 className="text-gray-800 fs-2">No Groups</h3>
          <p className="text-muted fs-5">Please join a group</p>
        </div>
      )}
    </div>
  );
};
