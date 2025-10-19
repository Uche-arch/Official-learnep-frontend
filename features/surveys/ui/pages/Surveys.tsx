"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { formatDistanceToNow, parseISO } from "date-fns";
import { useAuthData } from "@/features/auth/hooks/useAuthData";
import { accessControl } from "@/features/auth/lib/accessControl";
import { useLoadAllSurveys } from "@/features/surveys/hooks/useSurvey";
import { ROUTES } from "@/lib/constants/routes";
import { useSurveyStore } from "@/features/surveys/stores/surveyStore";
import toTitleCase from "@/lib/utils/toTitleCase";
import Pagination from "@/components/elements/Pagination";

export default function Surveys() {
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState<number>(6);
  const [selectedSurveys, setSelectedSurveys] = useState<string[]>([]);
  
  const router = useRouter();
  
  const { user, viewAsRole } = useAuthData();
  const role = user?.roleName ?? null;
  const permissions = useMemo(() => user?.permissions ?? [], [user]);
  
  const { refetch } = useLoadAllSurveys();
  
  const surveysMap = useSurveyStore((state) => state.surveys);
  const surveys = useMemo(() => Array.from(surveysMap.values()), [surveysMap]);
  
  // Refetch surveys
  useEffect(() => {
    if (!surveys) refetch();
  }, [refetch, surveys]);
  
  const totalItems = surveys.length || 0;
  
  const totalPages = useMemo(() => {
    return Math.ceil(totalItems / itemsPerPage);
  }, [itemsPerPage, totalItems]);
  
  const paginatedSurveys = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return surveys.slice(startIndex, startIndex + itemsPerPage);
  }, [surveys, currentPage, itemsPerPage]);
  
  // Handle page change
  const handlePageChange = useCallback((newPage: number) => {
    setCurrentPage(newPage);
  }, []);
  
  // Handle changing of number items per page
  const handleItemsPerPageChange = useCallback((newItemsPerPage: number) => {
    setItemsPerPage(newItemsPerPage);
    setCurrentPage(1);
  }, []);
  
  // Handle selecting all surveys
  const handleSelectAll = () => {
    if (selectedSurveys.length === surveys.length) {
      setSelectedSurveys([]);
    } else {
      setSelectedSurveys(surveys.map(survey => survey.id));
    }
  };
  
  // Handle selecting a survey
  const handleSelectSurvey = (surveyId: string) => {
    setSelectedSurveys(prev =>
      prev.includes(surveyId)
        ? prev.filter(id => id !== surveyId)
        : [...prev, surveyId]
    );
  };
  
  // Navigate to a new Survey form page
  const handleNewSurveyClick = () =>
    router.push(ROUTES.DASHBOARD.ACTIVITIES.SURVEY.NEW_SURVEY);
  
  // Navigate to survey content page
  const handleViewSurveyClick = (id: string) =>
    router.push(ROUTES.DASHBOARD.ACTIVITIES.SURVEY.CREATE_SURVEY_CONTENT(id));
  
  // Handle viewing of a new survey
  const handleEditSurveyClick = (surveyId: string) =>
    router.push(ROUTES.DASHBOARD.ACTIVITIES.SURVEY.VIEW_SURVEY(surveyId));
  
  const canSeeButton = accessControl(['admin', 'instructor'], [], viewAsRole, permissions);
  const canDeleteSurvey = accessControl(['admin'], [], role, permissions);
  
  return (
    <div className="col-xl-12">
      <div className="card mb-5 mb-xl-8">
        
        {/* Card Header */}
        <div className="card-header border-0 pt-4 pb-4">
          <h3 className="card-title align-items-start flex-column">
            <span className="card-label fw-bold fs-3 mb-1">Surveys</span>
            <span className="text-muted mt-1 fw-semibold fs-7">
              {surveys.length === 0
                ? "0 surveys"
                : surveys.length === 1
                  ? "1 survey"
                  : surveys.length > 50
                    ? `Over ${surveys.length} surveys`
                    : `${surveys.length} surveys`}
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
            
            {canSeeButton &&
              <button
                  type="button"
                  className="btn theme-primary-button ms-lg-8"
                  onClick={handleNewSurveyClick}
              >
                <i className="ki-duotone ki-plus fs-1 text-light"></i>
                Create Survey
              </button>
            }
          </div>
        </div>
        
        {/* Card Body */}
        <div className="card-body border-top py-3">
          {Array.isArray(surveys) && surveys.length > 0 ? (
            <>
              <div className="table-responsive">
                <table className="table table-row-bordered table-row-gray-100 theme-table-tr align-middle gs-0 gy-5">
                  <thead>
                    <tr className="fw-bold text-muted">
                      <th className="w-25px">
                        <div className="form-check form-check-sm form-check-custom form-check-solid">
                          <input
                            className="form-check-input"
                            type="checkbox"
                            checked={
                              selectedSurveys.length > 0 &&
                              selectedSurveys.length === surveys.length
                            }
                            onChange={handleSelectAll}
                          />
                        </div>
                      </th>
                      <th className="min-w-250px fs-6">Survey Title</th>
                      <th className="min-w-100px fs-6">Group(s)</th>
                      <th className="min-w-70px fs-6">Start</th>
                      <th className="min-w-70px fs-6">End</th>
                      <th className="min-w-70px fs-6">Participants</th>
                      <th className="min-w-70px fs-6 text-end">Actions</th>
                    </tr>
                  </thead>
                  
                  <tbody>
                    {paginatedSurveys.map((survey, index) => {
                      const startDate = survey.startDate
                        ? formatDistanceToNow(parseISO(survey.startDate), { addSuffix: true })
                        : "-";
                      
                      const endDate = survey.endDate
                        ? formatDistanceToNow(parseISO(survey.endDate), { addSuffix: true })
                        : "-";
                      
                      return (
                        <tr key={index}>
                          <td>
                            <div
                              className="form-check form-check-sm form-check-custom form-check-solid">
                              <input
                                className="form-check-input widget-13-check"
                                type="checkbox"
                                checked={selectedSurveys.includes(survey.id)}
                                onChange={() => handleSelectSurvey(survey.id)}
                              />
                            </div>
                          </td>
                          <td>
                            <span
                              className="text-gray-900 fw-bold d-block fs-6">
                                {toTitleCase(survey.title)}
                            </span>
                          </td>
                          <td>
                            <span className="text-gray-900 fw-bold d-block fs-6">
                              {
                                Array.isArray(survey.groupTitles) && survey.groupTitles.length > 0
                                  ? survey.groupTitles.join(" | ")
                                  : "-"
                              }
                            </span>
                          </td>
                          <td>
                            <span className="text-gray-900 fw-bold d-block fs-6">
                              {startDate}
                            </span>
                          </td>
                          <td>
                            <span className="text-gray-900 fw-bold d-block fs-6">
                              {endDate}
                            </span>
                          </td>
                          <td>
                            <span className="text-gray-900 fw-bold d-block fs-6">
                              {"-"}
                            </span>
                          </td>
                          
                          <td className="text-end">
                            <button
                              type="button"
                              className="btn btn-icon btn-bg-light btn-active-color-primary btn-sm me-1"
                              onClick={() => handleViewSurveyClick(survey.id)}
                            >
                              <i className="ki-duotone ki-switch fs-2">
                                <span className="path1"></span>
                                <span className="path2"></span>
                              </i>
                            </button>
                            
                            <button
                              type="button"
                              className="btn btn-icon btn-bg-light btn-active-color-primary btn-sm me-1"
                              onClick={() => handleEditSurveyClick(survey.id)}
                            >
                              <i className="ki-duotone ki-pencil fs-2">
                                <span className="path1"></span>
                                <span className="path2"></span>
                              </i>
                            </button>
                            
                            {canDeleteSurvey && (
                              <button
                                className="btn btn-icon btn-bg-light btn-active-color-primary btn-sm">
                                <i className="ki-duotone ki-trash fs-2">
                                  <span className="path1"></span>
                                  <span className="path2"></span>
                                  <span className="path3"></span>
                                  <span className="path4"></span>
                                  <span className="path5"></span>
                                </i>
                              </button>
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
              <h3 className="text-gray-800 fs-2">No Surveys</h3>
              <p className="text-muted fs-5">Please create a survey</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
