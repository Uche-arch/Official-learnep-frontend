"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useSessionStore } from "@/features/sessions/stores/sessionStore";
import { ROUTES } from "@/lib/constants/routes";
import { useRouter } from "next/navigation";
import { useAuthData } from "@/features/auth/hooks/useAuthData";
import { accessControl } from "@/features/auth/lib/accessControl";
import { useLoadAllSessions } from "@/features/sessions/hooks/useSession";
import { formatDateTime } from "@/features/sessions/lib/utils/formatDateTime";
import { SessionType } from "@/features/sessions/lib/types/sessionTypes";
import toTitleCase from "@/lib/utils/toTitleCase";
import Pagination from "@/components/elements/Pagination";
import CalendarView from "@/features/sessions/ui/pages/CalenderView";

export default function Sessions() {
  const [showCalendar, setShowCalendar] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState<number>(6);
  const [selectedSessions, setSelectedSessions] = useState<string[]>([]);
  
  const router = useRouter();
  
  const { viewAsRole, user } = useAuthData();
  const role = user?.roleName ?? null;
  const permissions = useMemo(() => user?.permissions ?? [], [user]);
  
  const { refetch } = useLoadAllSessions();
  
  const sessionsMap = useSessionStore((state) => state.sessions);
  const sessions = useMemo(() => Array.from(sessionsMap.values()), [sessionsMap]);
  
  // Refetch sessions
  useEffect(() => {
    if (!sessions) refetch();
  }, [refetch, sessions]);
  
  const totalItems = sessions.length || 0;
  
  const totalPages = useMemo(() => {
    return Math.ceil(totalItems / itemsPerPage);
  }, [itemsPerPage, totalItems]);
  
  const paginatedSessions = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return sessions.slice(startIndex, startIndex + itemsPerPage);
  }, [sessions, currentPage, itemsPerPage]);
  
  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages || 1);
    }
  }, [totalPages, currentPage]);
  
  // Handle page change
  const handlePageChange = (newPage: number) => {
    setCurrentPage(newPage);
  };
  
  // Handle changing of number items per page
  const handleItemsPerPageChange = (newItemsPerPage: number) => {
    setItemsPerPage(newItemsPerPage);
    setCurrentPage(1);
  };
  
  const toggleView = () => setShowCalendar(prev => !prev);
  
  // Handle creating of a new session button
  const handleCreateNewSession = () => {
    router.push(ROUTES.DASHBOARD.ACTIVITIES.SESSIONS.CREATE_SESSION());
  };
  
  // Handle clicking button to edit a session
  const handleEditSession = (sessionId: string, type: SessionType) => {
    router.push(ROUTES.DASHBOARD.ACTIVITIES.SESSIONS.CREATE_SESSION({query: {type, sessionId}}));
  };
  
  // Handle viewing of a session
  const handleViewSession = (sessionId: string) => {
    router.push(ROUTES.DASHBOARD.ACTIVITIES.SESSIONS.VIEW_SESSION(sessionId));
  };
  
  const handleSelectAll = () => {
    if (selectedSessions.length === sessions.length) {
      setSelectedSessions([]); // Deselect all
    } else {
      setSelectedSessions(sessions.map(session => session.id));
    }
  };
  
  const handleSelectSession = useCallback((sessionId: string) => {
    setSelectedSessions(prev =>
      prev.includes(sessionId)
        ? prev.filter(id => id !== sessionId)
        : [...prev, sessionId]
    );
  }, []);
  
  // Check Access
  const canSee = accessControl(["admin", "instructor"], [], viewAsRole, permissions);
  const canDelete = accessControl(["admin"], [], role, permissions);
  
  return (
    <div className="col-xl-12">
      <div className="card mb-5 mb-xl-8">
        
        {/* Card Header */}
        <div className="card-header border-0 pt-4 pb-4">
          <h3 className="card-title align-items-start flex-column">
            <span className="card-label fw-bold fs-3 mb-1">{viewAsRole === 'learner' ? "My Sessions" : "Sessions"}</span>
            <span className="text-muted mt-1 fw-semibold fs-7">
              {sessions.length === 0
                ? "0 sessions"
                : sessions.length === 1
                  ? "1 session"
                  : sessions.length > 50
                    ? `Over ${sessions.length} sessions`
                    : `${sessions.length} sessions`}
            </span>
          </h3>
          
          <div className="card-toolbar">
            <button type="button" className="btn btn-light">
              <i className="ki-duotone ki-filter fs-2">
                <span className="path1"></span>
                <span className="path2"></span>
              </i>
              Filter
            </button>
            
            <button
              type="button"
              className="btn theme-blue-button ms-lg-8"
              onClick={toggleView}
            >
              {showCalendar ? "View List" : "View Calendar"}
            </button>
            
            {canSee &&
                <button
                    type="button"
                    className="btn theme-primary-button ms-lg-8"
                    onClick={handleCreateNewSession}
                >
                    <i className="ki-duotone ki-plus fs-1 text-light"></i>
                    New Session
                </button>
            }
          </div>
        </div>
        
        {/* Card Body */}
        <div className="card-body border-top py-3">
          {showCalendar ? (
            <CalendarView />
          ) : (
            <>
              {Array.isArray(sessions) && sessions.length > 0 ? (
                <>
                  <div className="table-responsive">
                    <table className="table table-row-bordered table-row-gray-100 theme-table-tr align-middle gs-0 gy-5">
                      <thead>
                      <tr className="fw-bold text-muted">
                        <th className="w-25px">
                          <div className="form-check form-check-sm form-check-custom form-check-solid">
                            <input
                              name="select-sessions"
                              className="form-check-input"
                              type="checkbox"
                              checked={selectedSessions.length > 0 && selectedSessions.length === sessions.length}
                              onChange={handleSelectAll}
                            />
                          </div>
                        </th>
                        <th className="min-w-250px fs-6">Session Name</th>
                        <th className="min-w-150px fs-6">Group(s)</th>
                        <th className="min-w-70px fs-6">Date</th>
                        <th className="min-w-100px fs-6">Start Time</th>
                        <th className="min-w-90px fs-6">Duration</th>
                        <th className="min-w-70px fs-6">Participants</th>
                        <th className="min-w-150px fs-6">Instructor</th>
                        <th className="min-w-150px fs-6 text-end">Actions</th>
                      </tr>
                      </thead>
                      
                      <tbody>
                      {paginatedSessions.map((session, index) => {
                        const { date, time } = formatDateTime(session.dateTime);
                        
                        return (
                          <tr key={index}>
                            <td>
                              <div className="form-check form-check-sm form-check-custom form-check-solid">
                                <input
                                  className="form-check-input widget-13-check"
                                  name="select-session"
                                  type="checkbox"
                                  checked={selectedSessions.includes(session.id)}
                                  onChange={() => handleSelectSession(session.id)}
                                />
                              </div>
                            </td>
                            <td>
                              <span className="text-gray-900 fw-bold fs-6">
                                {toTitleCase(session.title)}
                              </span>
                            </td>
                            <td>
                              <span className="text-gray-900 text-capitalize fw-bold fs-6">
                                {session.groupTitles?.join(" | ")}
                              </span>
                            </td>
                            <td>
                              <span className="text-gray-900 fw-bold fs-6">{date}</span>
                            </td>
                            <td>
                              <span className="text-gray-900 fw-bold fs-6">{time}</span>
                            </td>
                            <td>
                              <span className="text-gray-900 fw-bold fs-6">{`${session.duration} mins`}</span>
                            </td>
                            <td>
                              <span className="text-gray-900 fw-bold fs-6">{`0/${session.capacity}`}</span>
                            </td>
                            <td>
                              <span className="text-gray-900 fw-bold fs-6">{session.instructorName}</span>
                            </td>
                            
                            <td className="text-end">
                              <button
                                type="button"
                                className="btn btn-icon btn-bg-light btn-active-color-primary btn-sm me-1"
                                onClick={() => handleViewSession(session.id)}
                              >
                                <i className="ki-duotone ki-switch fs-2">
                                  <span className="path1"></span>
                                  <span className="path2"></span>
                                </i>
                              </button>
                              
                              {canSee && (
                                <button
                                  className="btn btn-icon btn-bg-light btn-active-color-primary btn-sm me-1"
                                  onClick={() => handleEditSession(session.id, session.type as SessionType)}
                                >
                                  <i className="ki-duotone ki-pencil fs-2">
                                    <span className="path1"></span>
                                    <span className="path2"></span>
                                  </i>
                                </button>
                              )}
                              
                              {canSee || canDelete && (
                                <a href="#" className="btn btn-icon btn-bg-light btn-active-color-primary btn-sm">
                                  <i className="ki-duotone ki-trash fs-2">
                                    <span className="path1"></span>
                                    <span className="path2"></span>
                                    <span className="path3"></span>
                                    <span className="path4"></span>
                                    <span className="path5"></span>
                                  </i>
                                </a>
                              )}
                            </td>
                          </tr>
                        )
                      })}
                      </tbody>
                    </table>
                  </div>
                  
                  {/* Pagination */}
                  {totalPages > 1 && (
                    <Pagination
                      currentPage={currentPage}
                      totalPages={totalPages}
                      totalItems={totalItems}
                      itemsPerPage={itemsPerPage}
                      onPageChange={handlePageChange}
                      onItemsPerPageChange={handleItemsPerPageChange}
                    />
                  )}
                </>
              ) : (
                <div className="text-center py-10">
                  <h3 className="text-gray-800 fs-2">No Sessions</h3>
                  <p className="text-muted fs-5">Please add a new session</p>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
