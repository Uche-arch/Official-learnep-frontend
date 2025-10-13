"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { formatDistanceToNow, parseISO } from "date-fns";
import { useLoadAllQuizzes } from "@/features/quizzes/hooks/useQuiz";
import { useQuizStore } from "@/features/quizzes/store/quizStore";
import { ROUTES } from "@/lib/constants/routes";
import toTitleCase from "@/lib/utils/toTitleCase";
import Pagination from "@/components/elements/Pagination";

export default function QuizzesList() {
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState<number>(6);
  const [selectedQuizzes, setSelectedQuizzes] = useState<string[]>([]);
  
  const router = useRouter();
  
  const { refetch } = useLoadAllQuizzes();
  
  const quizzesMap = useQuizStore((state) => state.quizzes);
  const quizzes = useMemo(() => {
    return Array.from(quizzesMap.values())
      .filter((q) => q.isPublished && q.content?.questions?.every((qq) => !qq.isDraft))
      .map((q) => ({
        ...q,
        content: {
          ...q.content,
          questions: q.content?.questions.filter((qq) => !qq.isDraft) ?? [],
        },
      }));
  }, [quizzesMap]);
  
  // Refetch quizzes
  useEffect(() => {
    if (!quizzes) refetch();
  }, [quizzes, refetch]);
  
  const totalItems = quizzes.length || 0;
  
  const totalPages = useMemo(() => {
    return Math.ceil(totalItems / itemsPerPage);
  }, [itemsPerPage, totalItems]);
  
  const paginatedQuizzes = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return quizzes.slice(startIndex, startIndex + itemsPerPage);
  }, [quizzes, currentPage, itemsPerPage]);
  
  // Handle page change
  const handlePageChange = useCallback((newPage: number) => {
    setCurrentPage(newPage);
  }, []);
  
  // Handle changing of number items per page
  const handleItemsPerPageChange = useCallback((newItemsPerPage: number) => {
    setItemsPerPage(newItemsPerPage);
    setCurrentPage(1);
  }, []);
  
  // Handle selecting all quizzes
  const handleSelectAll = () => {
    if (selectedQuizzes.length === quizzes.length) {
      setSelectedQuizzes([]);
    } else {
      setSelectedQuizzes(quizzes.map(quiz => quiz.id));
    }
  };
  
  // Handle selecting a quiz
  const handleSelectQuiz = (quizId: string) => {
    setSelectedQuizzes(prev =>
      prev.includes(quizId)
        ? prev.filter(id => id !== quizId)
        : [...prev, quizId]
    );
  };
  
  // Navigate to view a quiz content
  const handleViewQuizClick = (id: string) =>
    router.push(ROUTES.DASHBOARD.ACTIVITIES.QUIZ.VIEW_QUIZ(id))
  
  return (
    <div className="col-xl-12">
      <div className="card mb-5 mb-xl-8">
        
        {/* Card Header */}
        <div className="card-header border-0 pt-4 pb-4">
          <h3 className="card-title align-items-start flex-column">
            <span className="card-label fw-bold fs-3 mb-1">My Quizzes</span>
            <span className="text-muted mt-1 fw-semibold fs-7">
              {quizzes.length === 0
                ? "0 quizzes"
                : quizzes.length === 1
                  ? "1 quiz"
                  : quizzes.length > 50
                    ? `Over ${quizzes.length} quizzes`
                    : `${quizzes.length} quizzes`}
            </span>
          </h3>
          
          <div className="card-toolbar">
            <button type="button" className="btn btn-light me-lg-8">
              <i className="ki-duotone ki-filter fs-2">
                <span className="path1"></span>
                <span className="path2"></span>
              </i>
              Filter
            </button>
            
            <button type="button" className="btn theme-primary-button">
              <i className="ki-duotone ki-plus fs-1 text-light"></i>
              Create Quiz
            </button>
          </div>
        </div>
        
        {/* Card Body */}
        <div className="card-body border-top py-3">
          {Array.isArray(quizzes) && quizzes.length > 0 ? (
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
                            selectedQuizzes.length > 1 &&
                            selectedQuizzes.length === quizzes.length
                          }
                          onChange={handleSelectAll}
                        />
                      </div>
                    </th>
                    <th className="min-w-250px fs-6">Quizz Title</th>
                    <th className="min-w-100px fs-6">Group(s)</th>
                    <th className="min-w-100px fs-6">Duration</th>
                    <th className="min-w-70px fs-6">Start</th>
                    <th className="min-w-70px fs-6">End</th>
                    <th className="min-w-70px fs-6">Updated</th>
                    <th className="min-w-70px fs-6">Status</th>
                    <th className="min-w-70px fs-6 text-end">Actions</th>
                  </tr>
                  </thead>
                  
                  <tbody>
                  {paginatedQuizzes.map((quiz, index) => {
                    const startDate = quiz.startDate
                      ? formatDistanceToNow(parseISO(quiz.startDate), { addSuffix: true })
                      : '-';
                    const endDate = quiz.endDate
                      ? formatDistanceToNow(parseISO(quiz.endDate), { addSuffix: true })
                      : '-';
                    const updatedAt = quiz.updatedAt
                      ? formatDistanceToNow(parseISO(quiz.updatedAt), { addSuffix: true })
                      : '-';
                    
                    return (
                      <tr key={index}>
                        <td>
                          <div
                            className="form-check form-check-sm form-check-custom form-check-solid">
                            <input
                              className="form-check-input widget-13-check"
                              type="checkbox"
                              checked={selectedQuizzes.includes(quiz.id)}
                              onChange={() => handleSelectQuiz(quiz.id)}
                            />
                          </div>
                        </td>
                        <td>
                          <span className="text-gray-900 fw-bold d-block fs-6">
                            {toTitleCase(quiz.title)}
                          </span>
                        </td>
                        <td>
                          <span className="text-gray-900 text-capitalize fw-bold d-block fs-6">
                            {
                              Array.isArray(quiz.groupTitles) && quiz.groupTitles.length > 0
                                ? quiz.groupTitles.join(" | ")
                                : "-"
                            }
                          </span>
                        </td>
                        <td>
                          <span className="text-gray-900 fw-bold d-block fs-6">
                            {quiz.duration} minutes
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
                            {updatedAt}
                          </span>
                        </td>
                        <td>
                          <span className={`badge fs-6 badge-light-${quiz.status === 'open' ? 'success' : 'danger'}`}>
                            {quiz.status}
                          </span>
                        </td>
                        <td className="text-end">
                          <button
                            className="btn btn-icon btn-bg-light btn-active-color-primary btn-sm me-1"
                            onClick={() => handleViewQuizClick(quiz.id)}
                          >
                            <i className="ki-duotone ki-switch fs-2">
                              <span className="path1"></span>
                              <span className="path2"></span>
                            </i>
                          </button>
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
              <h3 className="text-gray-800 fs-2">No Quizzes</h3>
              <p className="text-muted fs-5">Please create a quiz</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
