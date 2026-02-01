"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ROUTES } from "@/lib/constants/routes";
import { useRoleStore } from "@/features/roles/stores/roleStore";
import { useUserStore } from "@/features/users/stores/userStore";
import { useAuthData } from "@/features/auth/hooks/useAuthData";
import { accessControl } from "@/features/auth/lib/accessControl";
import useSignOut from "@/features/auth/hooks/useSignOut";
import isValidRole from "@/features/roles/lib/utils/isValidRole";
import sortByRoleHierarchy from "@/features/roles/lib/utils/sortByRoleHierarchy";
import avatar from "@/public/assets/media/avatars/300-1.jpg";

export default function UserMenuToggle() {
  const router = useRouter();
  const signOut = useSignOut();
  const { isUserFetched, viewAsRole, switchViewAsRole } = useAuthData();
  const { currentUser: user } = useUserStore();
  const roles = useRoleStore((state) => state.roles);
  
  const [isOpen, setIsOpen] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  
  const initials = useMemo(() => {
    if (!user) return "";
    return `${user.fullname.charAt(0)}`.toUpperCase();
  }, [user]);
  
  const sortedRoles = useMemo(() => {
    if (!user) return [];
    
    const allowedRoleNames: string[] =
      user.roleName === "admin"
        ? ["admin", "instructor", "learner"]
        : user.roleName === "instructor"
          ? ["instructor", "learner"]
          : [];
    
    return Array.from(roles.values())
      .filter((r) => allowedRoleNames.includes(r.name))
      .filter(isValidRole)
      .sort((a, b) => sortByRoleHierarchy(a.name, b.name));
  }, [roles, user]);
  
  const canSeeSwitchRoleButtons = useMemo(() => {
    if (!user) return false;
    return accessControl(["admin", "instructor"], [], user.roleName, user.permissions);
  }, [user]);
  
  const handleVisitGroups = () => {
    setIsOpen(false);
    router.push(ROUTES.DASHBOARD.GROUPS.LIST_GROUPS);
  };
  
  const handleLogoutClick = async () => {
    setIsOpen(false);
    await signOut();
  };
  
  const handleSwitchRole = (newRole: string) => {
    if (newRole !== viewAsRole) switchViewAsRole(newRole);
    setIsOpen(false);
  };
  
  const handleProfileClick = (id: string) => {
    setIsOpen(false);
    router.push(ROUTES.DASHBOARD.USERS.SINGLE_USER(id));
  };
  
  if (!user || !isUserFetched) return null;
  
  // Hover delay
  const handleMouseEnter = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setIsOpen(true);
  };
  const handleMouseLeave = () => {
    timeoutRef.current = setTimeout(() => setIsOpen(false), 250);
  };
  
  // Determine theme
  const theme = document.documentElement.getAttribute("data-bs-theme") || "light";
  const bgColor = theme === "dark" ? "#1e1e2f" : "#fff";
  const textColor = theme === "dark" ? "#fff" : "#000";
  const hoverColor = theme === "dark" ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.05)";
  const borderColor = theme === "dark" ? "#333" : "#e5e5e5";
  
  return (
    <div
      className="d-flex align-items-center ms-1 position-relative cursor-pointer"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/* Toggle button */}
      <div className="btn btn-flex align-items-center bg-hover-white bg-hover-opacity-10 py-2 ps-2 pe-2 me-n2">
        <div className="d-none d-md-flex flex-column align-items-end justify-content-center me-2 me-md-4">
          <span className="text-white opacity-75 fs-7 fw-semibold lh-1 mb-1 text-capitalize">
            {user.fullname}
          </span>
          <span className="text-white fs-6 fw-bold lh-1 text-capitalize">
            {viewAsRole}
          </span>
        </div>
        <div className="symbol symbol-30px symbol-md-40px rounded-0">
          {initials ? (
            <span
              className="symbol-label text-white fw-bold fs-3"
              style={{
                backgroundColor: "inherit",
                backdropFilter: "brightness(1.1)",
                WebkitBackdropFilter: "brightness(1.1)",
              }}
            >
              {initials}
            </span>
          ) : (
            <Image alt="avatar" src={avatar} />
          )}
        </div>
      </div>
      
      {/* Dropdown */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
            style={{
              position: "absolute",
              top: "100%",
              right: 0,
              zIndex: 999,
              width: "275px",
              backgroundColor: bgColor,
              borderRadius: "8px",
              color: textColor,
              boxShadow: "0 5px 15px rgba(0,0,0,0.2)",
              border: `1px solid ${borderColor}`,
            }}
            className="fw-semibold py-4 fs-6"
          >
            {/* User info */}
            <div className="menu-item px-3">
              <div className="menu-content d-flex align-items-center px-3">
                <div className="symbol symbol-50px me-5">
                  <Image
                    src={avatar.src}
                    alt="avatar"
                    width={50}
                    height={50}
                    className="rounded"
                  />
                </div>
                <div className="d-flex flex-column">
                  <div className="fw-bolder d-flex align-items-center fs-5 text-capitalize">
                    {user.fullname}
                  </div>
                  <div className="fw-semibold text-muted text-hover-primary fs-7">
                    {user.email}
                  </div>
                </div>
              </div>
            </div>
            
            <div className="separator my-2"></div>
            
            {canSeeSwitchRoleButtons && (
              <>
                <div className="menu-item px-5">
                  <h3 className="px-5 my-3 fw-bolder">Switch Roles</h3>
                  
                  {sortedRoles.map((role) => (
                    <label
                      key={role.id}
                      role="button"
                      className="custom-items-listing gap-2 menu-link text-capitalize text-hover-primary rounded-1"
                      onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = hoverColor)}
                      onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
                    >
                      <input
                        type="radio"
                        name="switch-role"
                        value={role.name}
                        checked={viewAsRole === role.name}
                        onChange={() => handleSwitchRole(role.name)}
                        className="form-check-input me-1 w-20px h-20px"
                      />
                      {role.name}
                    </label>
                  ))}
                </div>
                
                <div className="separator my-2"></div>
              </>
            )}
            
            <div className="menu-item px-5">
              <div
                className="menu-link px-5 text-hover-primary rounded-1"
                role="button"
                style={{ cursor: "pointer" }}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = hoverColor)}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
                onClick={() => handleProfileClick(user.id)}
              >
                My Profile
              </div>
            </div>
            
            <div className="menu-item px-5">
              <div
                className="menu-link px-5 text-hover-primary rounded-1"
                role="button"
                style={{ cursor: "pointer" }}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = hoverColor)}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
                onClick={handleVisitGroups}
              >
                My Groups
              </div>
            </div>
            
            <div className="menu-item px-5">
              <div
                className="px-5 menu-link text-hover-primary rounded-1"
                role="button"
                style={{ cursor: "pointer" }}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = hoverColor)}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
                onClick={handleLogoutClick}
              >
                Sign Out
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
