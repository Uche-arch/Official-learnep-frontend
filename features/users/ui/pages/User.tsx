"use client";

import Image from "next/image";
import { useRequiredParams } from "@/lib/utils/useRequiredParams";
import { useUserStore } from "@/features/users/stores/userStore";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ROUTES } from "@/lib/constants/routes";
import UserGroups from "@/features/users/ui/pages/UserGroups";
import UserCourses from "@/features/users/ui/pages/UserCourses";
import userImage from "@/public/assets/media/avatars/300-1.jpg"

const badgeClassMap: Record<string, string> = {
  admin: "danger",
  instructor: "primary",
  learner: "success",
};

export default function User() {
  const [activeTab, setActiveTab] = useState("courses");
  
  const router = useRouter();
  
  // Utility function to get the course ID from the URL
  const { userId } = useRequiredParams("userId");
  
  const user = useUserStore((state) => state.getUserById(userId));
  
  const renderTabContent = () => {
    if (!user) return;
    
    switch (activeTab) {
      case "courses":
        return <UserCourses userId={user.id} />;
      case "groups":
        return <UserGroups userId={user.id} />;
      case "activities":
        return <div>Activities Content Here</div>;
      case "payments":
        return <div>Payments Content Here</div>;
      case "files":
        return <div>Files Content Here</div>;
      case "info":
        return <div>Info Content Here</div>;
      default:
        return null;
    }
  };
  
  // Navigate to edit a user
  const handleEditUserClick = (userId: string) => {
    router.push(ROUTES.DASHBOARD.USERS.EDIT_USER(userId));
  };
  
  const userType = user?.roleName?.toLowerCase();
  const badgeClass = badgeClassMap[userType!];
  
  return (
    <div className="row gx-5 gx-xl-10">
      <div className="d-flex flex-column-fluid align-items-start">
        <div className="content flex-row-fluid">
          
          <div className="card mb-6 mb-xxl-8">
            <div className="card-body pt-9 pb-0">
              <div className="d-flex flex-wrap flex-sm-nowrap">
                <div className="me-7 mb-4">
                  <div className="symbol symbol-100px symbol-lg-160px symbol-fixed position-relative">
                    <Image src={userImage.src} width="160" height="160" alt="image" />
                    <div className={`position-absolute translate-middle bottom-0 start-100 mb-6 bg-${badgeClass} rounded-circle border border-4 border-body h-20px w-20px`}></div>
                  </div>
                </div>
                <div className="flex-grow-1">
                  {user && (
                    <div className="d-flex justify-content-between align-items-start flex-wrap mb-2">
                      <div className="d-flex flex-column">
                        <div className="d-flex align-items-center mb-2">
                          <span className="text-gray-900 fs-2 fw-bold me-1 text-capitalize">
                            {user.fullname}
                          </span>
                          
                          <i className={`ki-duotone ki-verify fs-1 text-${badgeClass}`}>
                            <span className="path1"></span>
                            <span className="path2"></span>
                          </i>
                        </div>
                        <div className="d-flex flex-wrap fw-semibold fs-6 mb-4 pe-2">
                          <span className="d-flex align-items-center text-gray-500 me-5 mb-2 text-capitalize">
                            <i className="ki-duotone ki-profile-circle fs-4 me-1">
                                <span className="path1"></span>
                                <span className="path2"></span>
                                <span className="path3"></span>
                            </i>
                            {user.roleName}
                          </span>
                          <span className="d-flex align-items-center text-gray-500 me-5 mb-2">
                            <i className="ki-duotone ki-geolocation fs-4 me-1">
                              <span className="path1"></span>
                              <span className="path2"></span>
                            </i>
                            SF, Bay Area
                          </span>
                          <span className="d-flex align-items-center text-gray-500 mb-2">
                            <i className="ki-duotone ki-sms fs-4 me-1">
                              <span className="path1"></span>
                              <span className="path2"></span>
                            </i>
                            {user.email}
                          </span>
                        </div>
                      </div>
                      <div className="d-flex my-4">
                        <button
                          type="button"
                          className="btn theme-primary-button"
                          onClick={() => handleEditUserClick(user?.id)}
                        >
                          Edit User
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
              
              {/* Tabs */}
              <ul className="nav nav-stretch nav-line-tabs nav-line-tabs-2x border-transparent fs-4 fw-bold">
                {["courses", "groups", "activities", "payments", "files", "info"].map((tab) => (
                  <li key={tab} className="nav-item mt-2">
                    <button
                      className={`ms-0 me-10 py-5 ${activeTab === tab ? "theme-color-green fw-bold" : "text-gray-500"}`}
                      onClick={() => setActiveTab(tab)}
                      style={{ background: "none", border: "none", borderBottom: activeTab === tab ? "3px solid #17C653" : "none" }}
                    >
                      {tab.charAt(0).toUpperCase() + tab.slice(1)}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          
          <div className="d-flex justify-content-end pe-6">
            <button type="button" className="btn theme-secondary-button rounded-1 d-flex justify-content-center py-5">
              <i className="ki-duotone ki-plus fs-1 me-2" style={{ color: "inherit" }}></i>
              <span className="fs-4">Enroll to Course</span>
            </button>
          </div>
          
          {/* Render tab-specific content here */}
          <div className="row mt-6 mb-xxl-8">
            <div className="col-xl-12">
              <div className="card mb-5 mb-xxl-8">
                <div className="card-body">
                  {renderTabContent()}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
