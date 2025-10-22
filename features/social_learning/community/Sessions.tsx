"use client";

import { FaUsers } from "react-icons/fa";
import Past from "@/features/social_learning/community/sessions/Past";
import Yours from "@/features/social_learning/community/sessions/Yours";
import Upcoming from "@/features/social_learning/community/sessions/Upcoming";
import DynamicHeaderTabs from "@/features/social_learning/shared/DynamicHeaderTabs";

const tabs = ["Upcoming", "Past", "Yours", "Nearby"];
const tabContent = {
  Upcoming: <Upcoming />,
  Past: <Past />,
  Yours: <Yours />,
  Nearby: <div className="card p-6 mt-6"></div>,
};

export default function Sessions() {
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
          title="Sessions"
          icon={<FaUsers />}
          tabContent={tabContent}
          defaultTab="Upcoming"
          storageKey="sessionsTabs" // optional key override
        />
      </div>
    </div>
  );
}
