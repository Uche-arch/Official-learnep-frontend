"use client";

import { useEffect, useState } from "react";
import { KIcon } from "@/features/social_learning/ui/elements/MakeIcons";
import { getStoredNavItem } from "@/features/social_learning/utils/getStoredNavItem";
import { setStoredNavItem } from "@/features/social_learning/utils/setStoredNavItem";
import { Group } from "@/features/groups/lib/types/groupTypes";
import groupImage from "@/public/assets/media/images/group-image.jpg";

interface GroupSpaceLeftProps {
  group: Group;
}

const navItems = [
  { id: "members", label: "Total Members", icon: "ki-chart-simple-2", paths: 4, badge: "danger", value: 231 },
  { id: "instructors", label: "Instructors", icon: "ki-profile-circle", paths: 3, badge: "primary", value: 2 },
  { id: "courses", label: "Courses", icon: "ki-folder", paths: 2, badge: "warning", value: 2 },
] as const;

export default function GroupSpaceLeft({ group }: GroupSpaceLeftProps) {
  const [active, setActive] = useState<string | null>(null);
  
  const defaultNavId = navItems.find((item) => item.label === "Total Members")?.id || navItems[0].id;
  
  useEffect(() => {
    const stored = getStoredNavItem();
    if (stored && navItems.some((item) => item.id === stored)) {
      setActive(stored);
      setStoredNavItem(stored); // Refresh timestamp on reload
    } else {
      setActive(defaultNavId);
      setStoredNavItem(defaultNavId);
    }
  }, [defaultNavId]);
  
  const handleNavClick = (id: string) => {
    setActive(id);
    setStoredNavItem(id);
  };
  
  return (
    <div className="d-lg-flex flex-column flex-lg-row-auto w-lg-325px">
      <div className="card mb-5 mb-xl-8">
        <div className="card-body p-0 d-flex flex-column">
          {/* Group Space Image */}
          <div className="px-5">
            <div
              className="mt-10 rounded"
              style={{
                backgroundImage: `url(${groupImage.src})`,
                backgroundSize: "cover",
                backgroundPosition: "center",
                backgroundRepeat: "no-repeat",
                width: "100%",
                height: "200px",
              }}
            ></div>
            
            {/* Group Space Title */}
            <div className="mt-10 text-center fs-2">
              {group.title}
            </div>
            
            {/* Group Space Code */}
            <div className="text-center mt-6">
              <strong className="bg-secondary fs-3 py-2 px-7">
                Class Code: {group.code}
              </strong>
            </div>
          </div>
          
          {/* Nav Items */}
          <div className="pe-5 mb-12">
            <ul className="nav nav-pills nav-pills-custom border-transparent flex-row align-items-center justify-content-between mt-6">
              {navItems.map(({ id, label, icon, paths, value, badge }) => {
                const isActive = id === active;
                
                return (
                  <li key={id} className="nav-item m-0 mt-8 w-100">
                    <div className={`d-flex flex-row align-items-center justify-content-between`}>
                      <div className="flex-grow-1">
                        <button
                          type="button"
                          className={`nav-link py-1 d-flex align-items-center text-gray-700 border-0 rounded-0 fs-4 border-start border-3 ${isActive ? "border-primary" : "border-transparent"}`}
                          onClick={() => handleNavClick(id)}
                        >
                          <KIcon name={icon} paths={paths} className={`fs-1 ms-5 me-3 text-muted`} />
                          {label}
                        </button>
                      </div>
                      
                      <div className={`badge badge-light-${badge} fs-6 w-50px py-3 d-flex align-items-center justify-content-center rounded-1`}>
                        {value}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
