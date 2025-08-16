import React from "react";
import { router } from "next/client";
import { ROUTES } from "@/lib/constants/routes";
import { useAuthData } from "@/features/auth/hooks/useAuthData";
import { useGetUserById } from "@/features/users/hooks/useUsers";

const options = [
  {
    path: ROUTES.DASHBOARD.CUSTOMIZE,
    title: "Customize Portal",
    description: "Brand your LMS",
    icon: (
      <span className="d-inline-block w-50 h-50 mb-2">
        <svg w-100 h-100 viewBox="0 0 24 24" version="1.1">
          <g stroke="none" strokeWidth="1" fill="none" fillRule="evenodd">
            <rect x="0" y="0" width="24" height="24"/>
            <path
              d="M13,19 L13,15.8999819 C15.2822403,15.4367116 17,13.4189579 17,11 C17,8.23857625 14.7614237,6 12,6 C9.23857625,6 7,8.23857625 7,11 C7,13.4189579 8.71775968,15.4367116 11,15.8999819 L11,19 L4,19 L4,4 L20,4 L20,19 L13,19 Z"
              fill="#000000"
            />
            <circle fill="#000000" opacity="0.3" cx="12" cy="11" r="2"/>
          </g>
        </svg>
      </span>
    ),
  },
  {
    path: ROUTES.DASHBOARD.ACTIVITIES.COURSES.NEW_COURSE,
    title: "Create Courses",
    description: "Develop learning content",
    icon: (
      <span className="d-inline-block w-50 h-50 mb-2">
        <svg w-100 h-100 viewBox="0 0 24 24" version="1.1">
          <g stroke="none" strokeWidth="1" fill="none" fillRule="evenodd">
            <rect x="0" y="0" width="24" height="24"/>
            <path
              d="M13,19 L13,15.8999819 C15.2822403,15.4367116 17,13.4189579 17,11 C17,8.23857625 14.7614237,6 12,6 C9.23857625,6 7,8.23857625 7,11 C7,13.4189579 8.71775968,15.4367116 11,15.8999819 L11,19 L4,19 L4,4 L20,4 L20,19 L13,19 Z"
              fill="#000000"
            />
            <circle fill="#000000" opacity="0.3" cx="12" cy="11" r="2"/>
          </g>
        </svg>
      </span>
    ),
  },
  {
    path: ROUTES.DASHBOARD.HOME,
    title: "Explore Dashboard",
    description: "Get familiar",
    icon: (
      <span className="d-inline-block w-50 h-50 mb-2">
        <svg w-100 h-100 viewBox="0 0 24 24" version="1.1">
          <g stroke="none" strokeWidth="1" fill="none" fillRule="evenodd">
            <rect x="0" y="0" width="24" height="24"/>
            <path
              d="M13,19 L13,15.8999819 C15.2822403,15.4367116 17,13.4189579 17,11 C17,8.23857625 14.7614237,6 12,6 C9.23857625,6 7,8.23857625 7,11 C7,13.4189579 8.71775968,15.4367116 11,15.8999819 L11,19 L4,19 L4,4 L20,4 L20,19 L13,19 Z"
              fill="#000000"
            />
            <circle fill="#000000" opacity="0.3" cx="12" cy="11" r="2"/>
          </g>
        </svg>
      </span>
    ),
  },
];

export default function Completed() {
  const { isAuthenticated, userId } = useAuthData();
  
  // Fetch user data
  const { data: user } = useGetUserById(userId!, {
    enabled: isAuthenticated && Boolean(userId),
  });
  
  return (
    <div className="current">
      <div className="w-100">
        
        {/* Title and welcome message */}
        <div className="pb-8 pb-lg-10">
          <h2 className="fw-bold">Your Are Done!</h2>
          <div className="text-muted fw-semibold fs-6">
            {`Welcome aboard, ${user && user.firstName}!`}
          </div>
        </div>
        
        <div className="mb-20">
          {/* Next actions section title */}
          <div className="fs-4 mb-5">
            What would you like to do first?
          </div>
          
          {/* Each of the boxes */}
          <div className="mb-5 fv-row">
            <div className="d-flex w-100 gap-3 justify-content-between flex-wrap">
              {options.map((option, index) => (
                <div
                  key={index}
                  className="d-flex flex-grow-1"
                  style={{minWidth: "120px", maxWidth: "30%", flexBasis: "30%"}} // Equal width
                >
                  <div
                    className="custom-radio-button p-8 pt-20 pb-20 w-100"
                    onClick={() => router.push(option.path)}
                  >
                    {/* Display SVG icon */}
                    {option.icon}
                    
                    {/* Title and Description */}
                    <div className="fs-5 fw-bold text-dark">{option.title}</div>
                    <span className="fs-7 fw-normal text-muted">{option.description}</span>
                  </div>
                </div>
              ))}
            </div>
          
          </div>
        </div>
        
        {/* Bottom advert section */}
        <div className="mb-8">
          <div className="notice d-flex bg-light-warning rounded border-warning border border-dashed p-10">
            <i className="ki-duotone ki-briefcase fs-3x me-5 orange-color">
              <span className="path1"></span>
              <span className="path2"></span>
            </i>
            <div className="d-flex flex-stack flex-grow-1">
              <div className="fw-semibold">
                <h4 className="text-gray-900 fw-bold">
                  Let&#39;s walk you through your portal.
                </h4>
                <div className="fs-6 text-gray-700">
                  Navigate your portal seamlessly with the help of
                  our, <a href="#" className="theme-color-green text-decoration-underline">Learnep wizzo</a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
