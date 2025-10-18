"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { showToast } from "@/lib/managers/toastManager";
import { useRequiredParams } from "@/lib/utils/useRequiredParams";
import { useUpdateRole } from "@/features/roles/hooks/useRole";
import { ROUTES } from "@/lib/constants/routes";
import { useRoleStore } from "@/features/roles/stores/roleStore";
import { usePermissionStore } from "@/features/permissions/stores/permissionStore";

export default function EditRolesAndPermissions() {
  const { roleId } = useRequiredParams("roleId");
  
  const router = useRouter();
  
  const getRoleById = useRoleStore((state) => state.getRoleById)
  const role = getRoleById(Number(roleId));
  
  const permissionsMap = usePermissionStore((state) => state.permissions);
  const permissions = useMemo(() => Array.from(permissionsMap.values()), [permissionsMap]);
  
  const { mutate: updateRole } = useUpdateRole();
  
  const [selectedPermissions, setSelectedPermissions] = useState<Set<string>>(new Set());
  
  const resetSelectedPermissions = useCallback(() => {
    if (role) {
      setSelectedPermissions(new Set(role.allPermissions.map((p) => String(p.id))));
    }
  }, [role]);
  
  useEffect(() => {
    resetSelectedPermissions();
  }, [resetSelectedPermissions, role]);
  
  const directPermissionIds = new Set(role?.permissions.map(String));
  const assignedPermissionIds = new Set(role?.allPermissions.map(p => String(p.id)));
  
  // Handle toggling of permissions
  const togglePermission = (id: string | number) => {
    const stringId = String(id);
    setSelectedPermissions((prev) => {
      const updated = new Set(prev);
      if (updated.has(stringId)) {
        updated.delete(stringId);
      } else {
        updated.add(stringId);
      }
      return updated;
    });
  };
  
  // Handle submitting of permissions
  const handleSubmit = () => {
    if (!role) return;
    
    const currentPermissionIds = new Set(role.permissions.map(p => String(p)));
    
    const areSame =
      selectedPermissions.size === currentPermissionIds.size &&
      Array.from(selectedPermissions).every(id => currentPermissionIds.has(id));
    
    if (areSame) {
      showToast("No changes to update.", { type: "info", autoClose: 3000 }).then();
      return;
    }
    
    updateRole({
      id: role.id,
      fullData: {
        ...role,
        permissions: Array.from(selectedPermissions),
      },
    }, {
      onError: () => {
        showToast("Failed to update role.", { type: "error", autoClose: 3000 }).then();
      },
      onSuccess: () => {
        showToast("Role updated successfully.", { type: "success", autoClose: 3000 }).then();
        router.push(ROUTES.DASHBOARD.USERS.ROLES_AND_PERMISSIONS);
      },
    });
  };
  
  if (!role) return;
  
  return (
    <div className="row gx-5 gx-xl-10">
      <div className="container">
        <div className="col-12 mb-10">
          <div className="card py-8 px-12">
            <div className="py-6 mb-6">
              <h3 className="fs-2">Update Role</h3>
            </div>
            
            <div className="py-6">
              <p className="fs-3">Role Name</p>
              <div
                className="fs-3 fw-bold p-4 ps-8 rounded-1 mb-12 text-capitalize"
                style={{ backgroundColor: "#F8F5FF" }}
              >
                {role.name}
              </div>
              
              <div className="ps-0 pe-6">
                {permissions?.map((permission) => {
                  const id = String(permission.id);
                  const isDirect = directPermissionIds.has(id);
                  const isAssigned = assignedPermissionIds.has(id); // includes inherited
                  
                  const isChecked = selectedPermissions.has(id);
                  const isToggleable = isDirect || !isAssigned; // only direct or unassigned
                  
                  return (
                    <div key={permission.id} className="form-check form-switch mb-6 p-0 d-flex justify-content-between align-items-center">
                      <div className="d-flex align-items-center">
                        <div
                          className="pe-2 rounded-2 w-8px h-4px"
                          style={{
                            color: "transparent",
                            backgroundColor: "#1B84FF",
                          }}
                        >
                          -
                        </div>
                        
                        <label className="ms-4 form-check-label fs-4">
                          {permission.name}
                        </label>
                      </div>
                      <input
                        className="form-check-input"
                        type="checkbox"
                        checked={isChecked}
                        disabled={!isToggleable} // disable inherited
                        onChange={() => {
                          if (isToggleable) togglePermission(id);
                        }}
                      />
                    </div>
                  )
                })}
              </div>
            </div>
            
            <div className="d-flex gap-4 justify-content-center p-6 py-8">
              <button
                className="btn btn-light rounded-1"
                onClick={resetSelectedPermissions}
              >
                Discard
              </button>
              
              <button
                className="btn theme-primary-button"
                onClick={handleSubmit}
              >
                Submit
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
