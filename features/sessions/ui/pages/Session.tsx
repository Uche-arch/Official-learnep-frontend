"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import dayjs from "dayjs";
import { SessionType } from "@/features/sessions/lib/types/sessionTypes";
import { ROUTES } from "@/lib/constants/routes";
import { useSessionStore } from "@/features/sessions/stores/sessionStore";
import { SESSION_TYPE_OPTIONS } from "@/features/sessions/lib/config/SessionConfigs";
import { useRouter } from "next/navigation";
import { useAuthData } from "@/features/auth/hooks/useAuthData";
import { accessControl } from "@/features/auth/lib/accessControl";
import { useRequiredParams } from "@/lib/utils/useRequiredParams";
import { useLoadAllSessions } from "@/features/sessions/hooks/useSession";
import toTitleCase from "@/lib/utils/toTitleCase";

export default function Session() {
  const [sessionDescription, setSessionDescription] = useState("");
  const [showSessionDropdown, setShowSessionDropdown] = useState(false);
  
  const { viewAsRole, user } = useAuthData();
  const permissions = useMemo(() => user?.permissions ?? [], [user]);
  
  // Utility function to get the quiz ID from the URL
  const { sessionId } = useRequiredParams("sessionId");
  
  const router = useRouter();
  
  const { refetch } = useLoadAllSessions();
  
  const getSessionById = useSessionStore((state) => state.getSessionById);
  const session = getSessionById(sessionId);
  
  // Refetch the data on page reload in edit mode
  useEffect(() => {
    if (sessionId && !session) refetch();
  }, [sessionId, session, refetch]);
  
  const dropdownRef = useRef<HTMLDivElement | null>(null);
  
  // Dynamically make textarea longer based on content
  const resizeTextArea = (element: HTMLTextAreaElement) => {
    element.style.height = "auto";
    element.style.height = `${element.scrollHeight}px`;
  };
  
  // Auto resize after each render
  useLayoutEffect(() => {
    const allTextAreas = document.querySelectorAll<HTMLTextAreaElement>(
      ".session-description-textarea"
    );
    
    allTextAreas.forEach((textarea) => {
      resizeTextArea(textarea);
    });
  }, [sessionDescription]);
  
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setShowSessionDropdown(false);
      }
    };
    
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setShowSessionDropdown(false);
      }
    };
    
    if (showSessionDropdown) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("keydown", handleEscape);
    }
    
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [showSessionDropdown]);
  
  // Handle selecting a session
  const handleSessionSelect = (type: SessionType) => {
    setShowSessionDropdown(false);
    router.push(
      ROUTES.DASHBOARD.ACTIVITIES.SESSIONS.CREATE_SESSION({ query: { type }, }),
    );
  };
  
  // Handle description change
  const handleDescriptionChange = (value: string) => {
    setSessionDescription(value);
  };
  
  const canSee = accessControl(['admin', 'instructor'], [], viewAsRole, permissions);
  
  const start = dayjs(session?.dateTime);
  const end = start.add(Number(session?.duration), "minute");
  
  return (
    <div className="col-12">
      <div className="card mb-5 mb-xl-10">
        
        {/* Card Header */}
        <div className="card-header p-8 d-flex flex-row justify-content-between align-items-center">
          <h3 className="ps-4 fs-2 mb-0 align-self-center">{viewAsRole === 'learner' ? "My Session" : "Session"}</h3>
        </div>
        
        {/* Card Body */}
        <div className="collapse show">
          <div className="card-body p-12" style={{ minHeight: "60vh" }}>
            {/* Description Field */}
            {canSee && (
              <div className="col mb-12">
                <textarea
                  name="session-description"
                  value={sessionDescription}
                  rows={1}
                  placeholder="Type in description here"
                  className="session-description-textarea form-control form-control-lg shadow-none overflow-hidden resize-none fs-4 border-0 rounded-0 p-0"
                  onInput={(e) => {
                    resizeTextArea(e.currentTarget);
                    handleDescriptionChange(e.currentTarget.value);
                  }}
                  style={{ height: "auto", minHeight: "0px" }}
                ></textarea>
              </div>
            )}
            
            {/* Render A Session */}
            <div className="rounded-1" style={{ border: "1px solid #99A1B7"}}>
              <div
                className="d-flex flex-column justify-content-center px-10 py-6"
                style={{ borderLeft: `8px solid ${session?.color || '#99A1B7'}`, marginLeft: "0.065rem", borderRadius: "5px 0 0 5px" }}
              >
                <h3 className="fw-bold" style={{ color: "#3F4254", fontSize: "1.8rem" }}>{session?.title}</h3>
                
                <div className="d-flex flex-row align-items-center justify-content-between mt-6">
                  <div className="d-flex flex-column align-items-center pe-4" style={{ color: "#3F4254" }}>
                    <span className="fw-bolder" style={{ fontSize: "1.7rem", lineHeight: "3rem" }}>
                      {start.format("MMM").toUpperCase()}
                    </span>
                    <span className="fw-bolder" style={{ fontSize: "3.5rem", lineHeight: "4rem" }}>
                      {start.format("DD")}
                    </span>
                    <span className="fw-bold" style={{ fontSize: "1.4rem", lineHeight: "3rem" }}>
                      {start.format("YYYY")}
                    </span>
                  </div>
                  
                  <div className="d-flex flex-column align-items-start fs-3">
                    <span className="text-muted fw-bold">TIME</span>
                    <span className="mt-4">
                      {`${start.format("HH:mm")} – ${end.format("HH:mm")}`}
                    </span>
                  </div>
                  <div className="d-flex flex-column align-items-start fs-3">
                    <span className="text-muted fw-bold">INSTRUCTOR</span>
                    <span className="mt-4">
                      {session?.instructorName}
                    </span>
                  </div>
                  <div className="d-flex flex-column align-items-start fs-3">
                    <span className="text-muted fw-bold">GROUP(S)</span>
                    <span className="mt-4">
                      {toTitleCase(session?.groupTitles?.join(" | ") || "")}
                    </span>
                  </div>
                  <div className="d-flex flex-column align-items-start fs-3">
                    <span className="text-muted fw-bold">CAPACITY</span>
                    <span className="mt-4">
                      {`0/${session?.capacity}`}
                    </span>
                  </div>
                  <div className="d-flex flex-column align-items-start fs-3">
                    <span className="text-muted fw-bold">LOCATION</span>
                    <span className="mt-4">
                      {session?.type === "inPersonSession" ? session?.location : "Online" }
                    </span>
                  </div>
                </div>
                
                <div className="mt-6">{session?.description}</div>
              </div>
            </div>
            
            {/* Add Quiz Content */}
            {canSee && (
              <div className="col mt-16 mb-12">
                <div className="position-relative">
                  <button
                    className="btn btn-success d-flex align-items-center mb-2"
                    style={{borderRadius: "0.45rem", padding: "10px 16px"}}
                    onClick={() => setShowSessionDropdown(!showSessionDropdown)}
                  >
                    <span className="svg-icon svg-icon-primary svg-icon-2x me-4">
                      <svg height="24px" viewBox="0 0 24 24" version="1.1">
                        <defs/>
                        <g stroke="none" strokeWidth="1" fill="none" fillRule="evenodd">
                          <rect fill="#ffffff" x="4" y="11" width="16" height="2" rx="1"/>
                          <rect fill="#ffffff" opacity="1"
                            transform="translate(12.000000, 12.000000) rotate(-270.000000) translate(-12.000000, -12.000000) "
                            x="4"
                            y="11" width="16" height="2" rx="1"/>
                        </g>
                      </svg>
                    </span>
                    Add Session
                    <span className="svg-icon svg-icon-primary svg-icon-2x ms-2">
                      <svg height="24px" viewBox="0 0 24 24" version="1.1">
                        <defs/>
                        <g stroke="none" strokeWidth="1" fill="none" fillRule="evenodd">
                          <polygon points="0 0 24 0 24 24 0 24"/>
                          <path
                            d="M6.70710678,15.7071068 C6.31658249,16.0976311 5.68341751,16.0976311 5.29289322,15.7071068 C4.90236893,15.3165825 4.90236893,14.6834175 5.29289322,14.2928932 L11.2928932,8.29289322 C11.6714722,7.91431428 12.2810586,7.90106866 12.6757246,8.26284586 L18.6757246,13.7628459 C19.0828436,14.1360383 19.1103465,14.7686056 18.7371541,15.1757246 C18.3639617,15.5828436 17.7313944,15.6103465 17.3242754,15.2371541 L12.0300757,10.3841378 L6.70710678,15.7071068 Z"
                            fill="#ffffff" fillRule="nonzero"
                            transform="translate(12.000003, 11.999999) rotate(-180.000000) translate(-12.000003, -11.999999) "/>
                        </g>
                      </svg>
                    </span>
                  </button>
                </div>
                
                {showSessionDropdown && (
                  <div
                    ref={dropdownRef}
                    className="position-absolute bg-light border p-4 ps-5 pe-5 rounded-0 z-index-3"
                    style={{
                      boxShadow: "2px 2px 4px 0 rgba(0, 0, 0, 0.2), 2px 2px 2px 0 rgba(0, 0, 0, 0.2)",
                      width: "350px"
                    }}
                  >
                    <div className="row">
                      {SESSION_TYPE_OPTIONS.map((option, i) => (
                        <div key={i} className={`col-6 ${i >= SESSION_TYPE_OPTIONS.length - 2 ? "mb-0" : "mb-4"}`}>
                          <div className="course-modal-option btn btn-sm w-100 rounded-1 p-2 pt-0 pb-0">
                            <div
                              className="d-flex flex-row align-content-center"
                              onClick={() => handleSessionSelect(option.type as SessionType)}
                              style={{textAlign: "left", color: "#2c2c2c", height: "50px"}}
                            >
                              <span className="d-flex align-items-center justify-content-center h-100">{option.icon}</span>
                              <span className="ms-3 d-flex align-items-center justify-content-center h-100">{option.label}</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
