"use client";

import { useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { ROUTES } from "@/lib/constants/routes";
import { useRoleStore } from "@/features/roles/stores/roleStore";
import { useLoadAllRoles } from "@/features/roles/hooks/useRole";
import isValidRole from "@/features/roles/lib/utils/isValidRole";
import sortByRoleHierarchy from "@/features/roles/lib/utils/sortByRoleHierarchy";

export default function RolesAndPermissions() {
  const router = useRouter();
  
  const { refetch } = useLoadAllRoles();
  
  // Refetch roles
  useEffect(() => {
    refetch();
  }, [refetch]);
  
  const roleMap = useRoleStore((state) => state.roles);
  const roles = useMemo(() => Array.from(roleMap.values()), [roleMap]);
  
  // Handle sorting of roles
  const sortedRoles = roles
    .filter(isValidRole)
    .sort((a, b) => sortByRoleHierarchy(a.name, b.name));
  
  // Navigate to edit a role
  const handleEditRoleClick = (id: number) =>
    router.push(ROUTES.DASHBOARD.USERS.EDIT_ROLES_AND_PERMISSIONS(id))
  
  return (
    <div className="row gx-5 gx-xl-10">
      <div className="container">
        <div className="row justify-content-center gy-8 gx-8 mb-10">
          {sortedRoles.map((role) => (
            <div key={role.id} className="col-12 col-sm-6 col-lg-4">
              <div className="card h-100">
                <div className="card-body py-8 px-10">
                  <h3 className="card-title fs-2 mb-8 text-capitalize">
                    {role.name}
                  </h3>
                  
                  <p className="fs-3 fw-bold text-muted">
                    Total users with this role: <span className="fw-bolder">{role.usersCount}</span>
                  </p>
                  
                  <div className="mt-8">
                    {role.allPermissions.length > 0 ? (() => {
                      const shownPermissions = role.allPermissions.slice(0, 5);
                      const hiddenCount = role.allPermissions.length - shownPermissions.length;
                      
                      return (
                        <>
                          {shownPermissions.map((permission) => (
                            <div key={permission.id} className="d-flex align-items-center mb-4">
                              <div
                                className="pe-2 rounded-2 w-8px h-4px"
                                style={{ color: "transparent", backgroundColor: "#1B84FF" }}
                              >
                                -
                              </div>
                              <label className="ms-4 form-check-label fs-4">
                                {permission.name}
                              </label>
                            </div>
                          ))}
                          {hiddenCount > 0 && (
                            <div className="d-flex align-items-center text-muted fs-4 fst-italic">
                              <div
                                className="pe-2 rounded-2 w-8px h-4px"
                                style={{ color: "transparent", backgroundColor: "#1B84FF" }}
                              >
                                -
                              </div>
                              <label className="ms-4 form-check-label fs-4">
                                and {hiddenCount} more...
                              </label>
                            </div>
                          )}
                        </>
                      )
                    })() : (
                      <p className="text-muted fst-italic">No permissions</p>
                    )}
                  </div>
                </div>
                
                <div className="d-flex gap-6 ps-10 pb-8 mt-4">
                  <button
                    type="button"
                    className="btn btn-light rounded-1"
                  >
                    View Role
                  </button>
                  
                  <button
                    type="button"
                    className="btn btn-light rounded-1"
                    onClick={() => handleEditRoleClick(role.id)}
                  >
                    Edit Role
                  </button>
                </div>
              </div>
            </div>
          ))}
          
          {/* "Add New Role" card */}
          <div className="col-12 col-sm-6 col-lg-4" style={{ minHeight: "450px" }}>
            <div className="card h-100 text-center">
              <div className="card-body py-6 px-8">
                <div className="fs-3 text-muted">
                  Add New Role
                </div>
              </div>
            </div>
          </div>
        
        </div>
      </div>
    </div>
  );
}
