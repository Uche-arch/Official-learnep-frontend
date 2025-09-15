"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { ROUTES } from "@/lib/constants/routes";
import { useEffect, useMemo, useRef, useState } from "react";
import { accessControl } from "@/features/auth/lib/accessControl";
import { useRoleStore } from "@/features/roles/stores/roleStore";
import { useUserStore } from "@/features/users/stores/userStore";
import { useAuthData } from "@/features/auth/hooks/useAuthData";
import useSignOut from "@/features/auth/hooks/useSignOut";
import isValidRole from "@/features/roles/lib/utils/isValidRole";
import sortByRoleHierarchy from "@/features/roles/lib/utils/sortByRoleHierarchy";
import avatar from "@/public/assets/media/avatars/300-1.jpg";

export default function UserMenuToggle() {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  
  const router = useRouter();
  const signOut = useSignOut();
  
  const { isUserFetched, viewAsRole, switchViewAsRole } = useAuthData();
  const { currentUser: user } = useUserStore();
  
  const initials = useMemo(() => {
    if (!user) return "";
    
    const { fullname = ""} = user;
    return `${fullname.charAt(0)}`.toUpperCase();
  }, [user]);
  
  // Add event listener when a menu is open
  useEffect(() => {
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);
  
  const roles = useRoleStore((state) => state.roles);
  
  // Handle sorting pf roles
  const sortedRoles = useMemo(() => {
    const allowedRoleNames: string[] =
      user?.role === "admin"
        ? ["admin", "instructor", "learner"]
        : user?.role === "instructor"
          ? ["instructor", "learner"]
          : [];
    
    return Array.from(roles.values())
      .filter((r) => allowedRoleNames.includes(r.name))
      .filter(isValidRole)
      .sort((a, b) => sortByRoleHierarchy(a.name, b.name));
  }, [roles, user]);
  
  // Check Access
  const canSeeSwitchRoleButtons = useMemo(() => {
    const role = user?.role ?? null;
    const permissions = user?.permissions ?? [];
    
    return accessControl(['admin', 'instructor'], [], role, permissions);
  }, [user]);
  
  // Toggle dropdown visibility
  const toggleMenu = () => {
    setIsOpen((prev) => !prev);
  };
  
  // Close the menu when clicking outside
  const handleClickOutside = (event: MouseEvent) => {
    if (!menuRef.current) return;
    
    const target = event.target as Node | null;
    if (menuRef.current && target && !menuRef.current.contains(target)) {
      setIsOpen(false);
    }
  };
  
  // Handle vist groups
  const handleVisitGroups = () => {
    router.push(ROUTES.DASHBOARD.GROUPS.LIST_GROUPS);
    setIsOpen(false);
  };
  
  // Handle sign out
  const handleLogoutClick = async () => {
    await signOut();
  };
  
  const handleSwitchRole = (newRole: string) => {
    if (newRole !== viewAsRole) {
      switchViewAsRole(newRole);
    }
    setIsOpen(false);
  };
  
  if (!user || !isUserFetched) {
    return null;
  }
  
  return (
    <div className="d-flex align-items-center ms-1 position-relative cursor-pointer" ref={menuRef}>
      {/* Menu toggle button */}
      <div
        className="btn btn-flex align-items-center bg-hover-white bg-hover-opacity-10 py-2 ps-2 pe-2 me-n2"
        onClick={toggleMenu}
      >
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
      
      {/* Dropdown menu */}
      {isOpen && (
        <div
          className={`menu menu-sub menu-sub-dropdown menu-column menu-rounded menu-gray-800
                     menu-state-bg menu-state-color fw-semibold py-4 fs-6 w-275px ${isOpen ? 'd-block' : 'd-none'}`}
          style={{
            opacity: isOpen ? 1 : 0,
            visibility: isOpen ? 'visible' : 'hidden',
            transform: isOpen ? 'translateY(0)' : 'translateY(25px)',
            transition: 'opacity 0.8s ease-in-out, transform 0.8s ease-in-out, visibility 0.8s'
          }}
        >
          <div className="menu-item px-3">
            <div className="menu-content d-flex align-items-center px-3">
              <div className="symbol symbol-50px me-5">
                <Image
                  alt="avatar"
                  src={avatar}
                />
              </div>
              <div className="d-flex flex-column">
                <div className="fw-bolder d-flex align-items-center fs-5 text-capitalize">
                  {user.fullname}
                </div>
                
                <span className="fw-semibold text-muted text-hover-primary fs-7">
                  {user.email}
                </span>
              </div>
            </div>
          </div>
          
          <div className="separator my-2"></div>
          
          {canSeeSwitchRoleButtons &&
            <>
              <div className="menu-item px-5">
                  <h3 className="px-5 my-3 fw-bolder">Switch Roles</h3>
                
                {sortedRoles.map((role) => (
                  <label
                    key={role.id}
                    className="custom-items-listing gap-2 menu-link text-capitalize"
                  >
                    <input
                      type="radio"
                      name="switch-role"
                      className="form-check-input me-1 w-20px h-20px"
                      value={role.name}
                      checked={viewAsRole === role.name}
                      onChange={() => handleSwitchRole(role.name)}
                    />
                    {role.name}
                  </label>
                ))}
              </div>

              <div className="separator my-2"></div>
            </>
          }
          
          <div className="menu-item px-5">
            <a href={ROUTES.DASHBOARD.SETTINGS} className="menu-link px-5">My Profile</a>
          </div>
          
          {/* My Groups */}
          <div className="menu-item px-5 my-1">
            <div
              className="menu-link px-5"
              role="button"
              tabIndex={0}
              onClick={handleVisitGroups}
            >
              My Groups
            </div>
          </div>
          
          {/* Sign out button */}
          <div className="menu-item px-5">
            <div
              className="menu-link px-5"
              role="button"
              tabIndex={0}
              onClick={handleLogoutClick}
            >
              Sign Out
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
