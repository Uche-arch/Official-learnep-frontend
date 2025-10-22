"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ROUTES } from "@/lib/constants/routes";
import { useGroupStore } from "@/features/groups/stores/groupStore";
import { badgeClassMap } from "@/features/users/lib/config/BadgeClassMap";
import { useAuthData } from "@/features/auth/hooks/useAuthData";
import { useLoadAllGroups } from "@/features/groups/hooks/useGroup";
import { formatCompactNumbers } from "@/lib/utils/formatCompactNumbers";
import { KIcon } from "@/features/social_learning/ui/elements/MakeIcons";
import avatar from "@/public/assets/media/avatars/300-3.jpg";

export type MainTab = "feeds" | "members" | "sessions" | "spaces";

const navItems = [
  { id: "feeds", label: "Feeds", icon: "ki-row-horizontal", paths: 2, type: "main" },
  { id: "members", label: "Members", icon: "ki-chart-simple-2", paths: 4, type: "main" },
  { id: "sessions", label: "Sessions", icon: "ki-profile-circle", paths: 3, type: "main" },
  { id: "spaces", label: "Spaces", icon: "ki-folder", paths: 2, type: "collapsible" },
] as const;

interface LeftSideProps {
  activeTab: MainTab;
  onSelectTab: (tab: MainTab) => void;
  activeSpaceId: string | null;
  onSelectSpace: (spaceId: string) => void;
}

export default function LeftSide({
  activeTab,
  onSelectTab,
  activeSpaceId,
  onSelectSpace
}: LeftSideProps) {
  const [spacesOpen, setSpacesOpen] = useState(true);
  
  const router = useRouter();
  const pathname = usePathname();
  
  const { user } = useAuthData();
  const userType = user?.roleName?.toLowerCase();
  const badgeClass = badgeClassMap[userType!];
  
  const { refetch } = useLoadAllGroups();
  const loadAllGroups = useGroupStore((state) => state.loadAllGroups);
  const groups = loadAllGroups();
  
  // Refetch data on reload
  useEffect(() => {
    if (!groups) {
      refetch();
    }
  }, [groups, refetch]);
  
  const stats = [
    { label: "POSTS", value: 642 },
    { label: "FOLLOWERS", value: "24000" },
    { label: "FOLLOWING", value: "12000" },
  ];
  
  const handleClickSpaceNav = () => {
    if (pathname !== ROUTES.DASHBOARD.SOCIAL_LEARNING.SPACES()) {
      router.push(ROUTES.DASHBOARD.SOCIAL_LEARNING.SPACES());
    }
  }
  
  return (
    <div className="d-lg-flex flex-column flex-lg-row-auto w-lg-325px">
      <div className="card mb-5 mb-xl-8">
        <div className="card-body pt-15 px-0 d-flex flex-column">
          {/* Avatar */}
          <div className="d-flex flex-column text-center mb-9 px-9">
            <div className="symbol symbol-80px symbol-lg-150px mb-4">
              <Image src={avatar.src} className="rounded-circle" width="100" height="100" alt="userAvatar" />
            </div>
            <div>
              <p className="text-gray-800 fw-bold fs-4 mb-1 text-capitalize">
                {user?.fullname}
              </p>
              <span className={`badge ${badgeClass} fs-6 fw-semibold`}>
                {user?.roleName}
              </span>
            </div>
          </div>
          
          {/* Stats */}
          <div className="row px-9 mb-4">
            {stats.map(({ label, value }) => (
              <div key={label} className="col-md-4 text-center">
                <div className="text-gray-800 fw-bold fs-3">
                  <span>{formatCompactNumbers(value)}</span>
                </div>
                <span className="text-gray-500 fs-8 d-block fw-bold">{label}</span>
              </div>
            ))}
          </div>
          
          {/* Navigation Items */}
          <ul className="nav nav-pills nav-pills-custom flex-column border-transparent fs-5 fw-bold mt-8">
            {navItems.map(({ id, label, icon, paths, type }) => {
              if (type === "collapsible") {
                return (
                  <li key={id} className="nav-item mt-8">
                    <div className="d-flex align-items-center">
                      {/* Spaces Nav Item */}
                      <div className="flex-grow-1">
                        <button
                          type="button"
                          onClick={handleClickSpaceNav}
                          className={[
                            "nav-link text-muted text-active-primary ms-0 py-0 me-10 ps-9 border-0",
                            (activeTab === "spaces" || activeSpaceId) && "active text-primary",
                          ].filter(Boolean).join(" ")}
                        >
                          <span>
                              <KIcon name={icon} paths={paths} className="fs-3 text-muted me-3" />
                            {label}
                          </span>
                        </button>
                      </div>
                      
                      {/* Accordion Icon */}
                      <div className="me-5">
                        <motion.i
                          initial={false}
                          animate={{ rotate: spacesOpen ? 180 : 0 }}
                          transition={{ duration: 0.25 }}
                          className="ki-duotone ki-down fs-2 me-2 cursor-pointer"
                          onClick={() => setSpacesOpen((open) => !open)}
                        >
                          <span className="path1" />
                        </motion.i>
                      </div>
                    </div>
                    
                    {/* Collapsible list */}
                    <AnimatePresence initial={false}>
                      {spacesOpen && (
                        <motion.div
                          key="spaces-collapse"
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.4, ease: "easeInOut" }}
                          style={{ overflow: "hidden" }}
                          className="mt-2"
                        >
                          <ul className="nav nav-pills nav-pills-custom flex-column border-transparent fs-5">
                            {groups.map(group => (
                              <li key={group.id} className="nav-item mt-3">
                                <button
                                  type="button"
                                  onClick={() => onSelectSpace(group.id)}
                                  className="nav-link text-muted text-active-primary ms-0 py-1 ps-10 border-0 w-100 text-start"
                                >
                                  {group.title}
                                </button>
                              </li>
                            ))}
                          </ul>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </li>
                );
              }
              
              {/* Main Nav Items */}
              return (
                <li className="nav-item mt-8" key={id}>
                  <button
                    type="button"
                    onClick={() => onSelectTab(id as MainTab)}
                    className={[
                      "nav-link text-muted text-active-primary ms-0 py-0 me-10 ps-9 border-0 position-relative",
                      activeTab === id && "active",
                    ].filter(Boolean).join(" ")}
                  >
                    <KIcon name={icon} paths={paths} className="fs-3 text-muted me-3" />
                    {label}
                    {activeTab === id && (
                      <span className="bullet-custom position-absolute start-0 top-0 w-3px h-100 bg-primary rounded-end"></span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
          
          {/* Spacer */}
          <div className="flex-grow-1" />
          
          {/* Settings */}
          <ul className="nav nav-pills nav-pills-custom flex-column border-transparent fs-5 fw-bold mt-8">
            <li className="nav-item mt-8">
              <button
                type="button"
                className="nav-link text-muted text-active-primary ms-0 py-0 me-10 ps-9 border-0"
              >
                <KIcon name="ki-setting-2" paths={2} className="fs-3 text-muted me-3" />
                Settings
              </button>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
