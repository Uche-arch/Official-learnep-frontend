"use client";

import { useEffect, useLayoutEffect, useState } from "react";
import ModalManager, { ModalKeys } from "@/features/modals/ModalManager";
import { FaCog } from "react-icons/fa";
import { useRouter } from "next/navigation";
import { showToast } from "@/lib/managers/toastManager";
import { useRequiredParams } from "@/lib/utils/useRequiredParams";
import { extractAssignmentQuestion } from "@/features/assignments/lib/utils/extractAssignmentQuestion";
import { useLoadAllAssignments, useUpdateAssignmentQuestion } from "@/features/assignments/hooks/useAssignment";
import { ROUTES } from "@/lib/constants/routes";
import { useAssignmentStore } from "@/features/assignments/stores/assignmentStore";
import toTitleCase from "@/lib/utils/toTitleCase";
import TextEditor from "@/components/elements/TextEditor";

export default function AssignmentQuestionForm() {
  const [activeModal, setActiveModal] = useState<ModalKeys | null>(null);
  const [assignmentQuestion, setAssignmentQuestion] = useState("");
  
  const router = useRouter();
  
  // Utility function to get the assignment ID from the URL
  const { assignmentId } = useRequiredParams("assignmentId");
  
  const { refetch } = useLoadAllAssignments();
  
  const getAssignmentById = useAssignmentStore((state) => state.getAssignmentById);
  const assignment = getAssignmentById(assignmentId);
  
  // Refetch assignments
  useEffect(() => {
    if (!assignment) refetch();
  }, [assignment, refetch]);
  
  useEffect(() => {
    setAssignmentQuestion(extractAssignmentQuestion(assignment?.question));
  }, [assignment?.question]);
  
  const { mutate: updateAssignmentQuestion } = useUpdateAssignmentQuestion();
  
  // Dynamically make textarea longer based on content
  const resizeTextArea = (element: HTMLTextAreaElement) => {
    element.style.height = "auto";
    element.style.height = `${element.scrollHeight}px`;
  };
  
  // Auto resize after each render
  useLayoutEffect(() => {
    const allTextAreas = document.querySelectorAll<HTMLTextAreaElement>(
      ".assignment-textarea"
    );
    
    allTextAreas.forEach((textarea) => {
      resizeTextArea(textarea);
    });
  }, [assignmentQuestion]);
  
  // Open modal for a specific setting
  const handleOpenModal = (key: ModalKeys) => {
    setActiveModal(key);
  };
  
  // Handle text change
  const handleTextQuestionChange = (value: string) => {
    setAssignmentQuestion(value);
  };
  
  // Handle submitting of data
  const handleSubmit = () => {
    if (!assignment) return;
    
    updateAssignmentQuestion({
      id: assignment.id,
      question: { question :assignmentQuestion },
    },{
      onSuccess: () => {
        showToast(
          "Assignment question updated successfully!",
          { type: "success", autoClose: 3000 },
        );
        router.push(ROUTES.DASHBOARD.ACTIVITIES.ASSIGNMENTS.LIST_ASSIGNMENTS);
      },
      onError: (error: unknown) => {
        if (error instanceof Error) {
          showToast(
            `Error updating assignment question: ${error.message}`,
            { type: "error", autoClose: 3000 },
          );
        } else {
          showToast(
            "An unknown error occurred while updating the assignment question.",
            { type: "error", autoClose: 3000 },
          );
        }
      },
    });
  };
  
  return (
    <div className="col-xl-12">
      <div className="card mb-5 mb-xl-10">
        
        {/* Form - Card Body */}
        <div className="collapse show">
          <form className="form">
            <div className="card-body p-12">
              <div className="d-flex flex-row justify-content-between align-items-center mb-8">
                <h3 className="fs-1 mb-0 align-self-center">{assignment && toTitleCase(assignment.title)}</h3>
                
                <button
                  type="button"
                  className="btn theme-primary-button p-4"
                  onClick={handleSubmit}
                >
                  Submit Assignment
                </button>
              </div>
              
              <div className="border border-2 p-0" style={{ minHeight: "50vh" }}>
                {/* Text Field */}
                <TextEditor />
              </div>
            </div>
          </form>
        </div>
        
        {/* Card Footer */}
        <div className="border-top p-4 pe-12 d-flex justify-content-end">
          <FaCog
            className="fs-3 cursor-pointer rotate-on-hover"
            style={{ color: "#99A1B7" }}
            onClick={() => handleOpenModal("inAssignmentSettings")}
          />
        </div>
        
        {/* Modal manager */}
        <ModalManager
          activeModal={activeModal}
          onClose={() => setActiveModal(null)}
          extraProps={{
            assignmentId: assignment?.id
          }}
        />
      </div>
    </div>
  );
}
