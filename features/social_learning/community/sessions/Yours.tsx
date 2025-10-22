"use client";

import { useRef, useState } from "react";
import dayjs from "dayjs";
import { useUserStore } from "@/features/users/stores/userStore";
import { useSessionStore } from "@/features/sessions/stores/sessionStore";
import { useLoadAllSessions } from "@/features/sessions/hooks/useSession";
import { useOutsideClick } from "@/features/social_learning/utils/useOutsideClick";
import { CustomMoreVertical } from "@/features/social_learning/ui/elements/CustomMoreVertical";
import { getBackgroundColorForSession } from "@/features/social_learning/utils/getBackgroundColor";

export default function Yours() {
  const [menuOpenId, setMenuOpenId] = useState<string | null>(null);
  
  const dropdownRef = useRef<HTMLDivElement>(null);
  useOutsideClick(dropdownRef, () => setMenuOpenId(null));
  
  useLoadAllSessions();
  const loadAllSessions = useSessionStore((state) => state.loadAllSessions);
  const sessions = loadAllSessions();
  const user = useUserStore((state) => state.currentUser) // Current user
  
  // Filter only sessions where the instructor matches the current user
  const mySessions = sessions.filter((session) => {
    return session.instructor === user?.id;
  });
  
  return (
    <div className="card p-8 mt-6 rounded-1">
      {Array.isArray(mySessions) && mySessions.length > 0 ? (
        <>
          {mySessions.map((session, index) => {
            const start = dayjs(session.dateTime);
            const end = start.add(Number(session.duration), "minute");
            
            const bgColor = getBackgroundColorForSession(session.id);
            
            const isPast = end.isBefore(dayjs());
            
            return (
              <div
                key={session.id}
                className={`card hover-group d-flex flex-row align-items-center border-0 py-5 px-6 ${index === 0 ? '' : 'mt-8' }`}
                style={{ backgroundColor: bgColor }}
              >
                
                <div className="flex-grow-1">
                  {/* Date and Time*/}
                  <div className="d-flex justify-content-between align-items-start" style={{ minHeight: "40px", marginLeft: "80px"}}>
                    <span className="text-uppercase text-gray-700 fs-6 fw-bold text-muted">
                      {start.format("ddd. DD MMM, YYYY").toUpperCase()}
                    </span>
                    <span className="fs-6 text-gray-700 fw-bold">
                      {`${start.format("HH:mm")} – ${end.format("HH:mm")}`}
                    </span>
                  </div>
                  
                  <div className="d-flex align-items-center mb-2">
                    {/* Name Initial */}
                    <div
                      className="rounded-1 text-black fs-1 fw-bold d-flex align-items-center justify-content-center me-6"
                      style={{
                        width: "60px",
                        height: "60px",
                        backgroundColor: "#D9D9D9",
                        flexShrink: 0,
                        flexGrow: 0,
                      }}
                    >
                      {session.title[0]?.toUpperCase() || "?"}
                    </div>
                    
                    {/* Session Title */}
                    <div className="d-flex align-items-center">
                      <div className="flex-grow-1">
                        <div className="fw-bolder fs-2">{session.title}</div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="d-flex align-items-end" style={{ marginLeft: "80px"}}>
                    {/* Instructor and Group */}
                    <div className="d-flex flex-grow-1 flex-wrap gap-4 text-muted small">
                      <div className="fs-5 fw-bold mb-0 pb-0">by {session.instructorName}</div>
                      <div className="fs-5 fw-bold">
                        {
                          Array.isArray(session.groupTitles) && session.groupTitles.length > 0
                            ? session.groupTitles.join(", ")
                            : "-"
                        }
                      </div>
                    </div>
                    
                    {/* Join/View Button and MoreVertical */}
                    <div className="d-flex align-items-center position-relative gap-2">
                      <button
                        className="hover-button btn btn-light btn-active-gray btn-sm py-3 px-4 rounded-1 text-nowrap"
                        style={{ border: "1px solid #99A1B7"}}
                        onClick={() => {}}
                      >
                        {isPast ? `View Session` : `Join Session`}
                      </button>
                      
                      {/* Toggle Menu */}
                      <button
                        className="btn ms-2 p-1"
                        onClick={() =>
                          setMenuOpenId(menuOpenId === session.id ? null : session.id)
                        }
                      >
                        <CustomMoreVertical />
                      </button>
                      
                      {/* Menu Dropdown */}
                      {menuOpenId === session.id && (
                        <div
                          ref={dropdownRef}
                          className="position-absolute text-start bg-white shadow-sm"
                          style={{
                            left: "100%", // Open to the left of the button
                            top: "0",
                            width: "200px",
                            border: "1px solid #ccc",
                            borderRadius: "0.5rem",
                            zIndex: 9999,
                          }}
                        >
                          <ul className="list-unstyled px-5 py-4 mb-0">
                            {["Add to Calendar", "Bookmark Session", "Mute Session", "Share", "More"].map((item) => (
                              <li
                                key={item}
                                className="p-2 mb-2 fs-6 text-gray-700 cursor-pointer"
                                style={{
                                  transition: "background-color 0.2s ease-in-out",
                                }}
                                onMouseEnter={(e) =>
                                  (e.currentTarget.style.backgroundColor = "#f6f6f6")
                                }
                                onMouseLeave={(e) =>
                                  (e.currentTarget.style.backgroundColor = "transparent")
                                }
                              >
                                {item}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </>
      ) : (
        <div className="text-muted">
          No personal sessions available.
        </div>
      )}
    </div>
  );
}
