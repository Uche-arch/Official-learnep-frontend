"use client";

import { FaUsers } from "react-icons/fa";
import Explore from "@/features/social_learning/community/members/Explore";
import DynamicHeaderTabs from "@/features/social_learning/shared/DynamicHeaderTabs";

const tabs = ["Explore", "Top", "Newest", "Hosts", "Online Now"];
const tabContent = {
  Explore: <Explore />,
  Top: <div className="card p-6 mt-6"></div>,
  Newest: <div className="card p-6 mt-6"></div>,
  Hosts: <div className="card p-6 mt-6"></div>,
  "Online Now": <div className="card p-6 mt-6"></div>,
};

export default function Members() {
  return (
    <div className="w-100 flex-lg-row-fluid mx-lg-6">
      <div className="d-flex d-lg-none align-items-center justify-content-end mb-10">
        <div className="d-flex align-items-center gap-2">
          <div className="btn btn-icon btn-active-color-primary w-30px h-30px"
               id="kt_social_start_sidebar_toggle">
            <i className="ki-duotone ki-profile-circle fs-1">
              <span className="path1"></span>
              <span className="path2"></span>
              <span className="path3"></span>
            </i>
          </div>
          <div className="btn btn-icon btn-active-color-primary w-30px h-30px"
               id="kt_social_end_sidebar_toggle">
            <i className="ki-duotone ki-scroll fs-1">
              <span className="path1"></span>
              <span className="path2"></span>
              <span className="path3"></span>
            </i>
          </div>
        </div>
      </div>
      
      {/* Content and Active Tab */}
      <div className="mb-10">
        <DynamicHeaderTabs
          navItems={tabs}
          title="Members"
          icon={<FaUsers />}
          tabContent={tabContent}
          defaultTab="Explore"
          storageKey="membersTabs" // optional key override
        />
      </div>
    </div>
  );
}
