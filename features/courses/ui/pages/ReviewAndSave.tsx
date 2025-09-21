"use client";

import React, { useMemo } from "react";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";
import { ROUTES } from "@/lib/constants/routes";
import { useGroupStore } from "@/features/groups/stores/groupStore";
import { CourseData } from "@/features/courses/lib/types/courseType";
import { useAddCourse, useUpdateCourse } from "@/features/courses/hooks/useCourse";

interface ReviewAndSaveProps {
  formData: CourseData;
  courseId: string;
  prevStep: () => void;
  isEditMode: boolean;
}

export default function ReviewAndSave({
  formData,
  courseId,
  prevStep,
  isEditMode,
}: ReviewAndSaveProps) {
  const { mutate: addCourse, isPending, isError, error } = useAddCourse();
  const { mutate: updateCourse } = useUpdateCourse();
  
  const groupsMap = useGroupStore((state) => state.groups);
  const groups = useMemo(() => Array.from(groupsMap.values()), [groupsMap]);
  
  const router = useRouter();
  
  // Handle mapping group id to title
  const groupIdToTitle = Object.fromEntries(
    groups.map(g => [g.id, g.title])
  );
  
  // Handle submitting of the course data
  const handleSubmit = (e: React.FormEvent<HTMLButtonElement>) => {
    e.preventDefault();
    
    if (isEditMode && courseId) {
      updateCourse(
        {
          id: courseId,
          updatedCourse: formData
        }, {
          onSuccess: () => {
            toast.success("Course updated successfully!");
            router.push(ROUTES.DASHBOARD.ACTIVITIES.COURSES.LIST_COURSES);
          },
          onError: (error: unknown) => {
            if (error instanceof Error) {
              toast.error(`Error updating course: ${error.message}`);
            } else {
              toast.error("An unknown error occurred while updating the course.");
            }
          },
        });
    } else {
      addCourse(formData, {
        onSuccess: (data) => {
          toast.success("Course added successfully!");
          // Navigate to the created course content, using the id from the server
          router.push(ROUTES.DASHBOARD.ACTIVITIES.COURSES.CREATE_COURSE_CONTENT(data.id));
        },
        onError: (error: unknown) => {
          if (error instanceof Error) {
            toast.error(`Error adding course: ${error.message}`);
          } else {
            toast.error("An unknown error occurred while adding the course.");
          }
        },
      });
    }
  };
  
  return (
    <div className="card mb-5 mb-xl-10">
      {/* Card Header */}
      <div className="card-header border-0 pt-4 pb-4">
        <h2 className="card-title align-items-start flex-column">
          <span className="card-label fw-bold fs-2 mb-1">Review and Save</span>
          <span className="text-muted mt-1 fw-semibold fs-6">Review your details and save</span>
        </h2>
      </div>
      
      {/* Form - Card Body */}
      <div className="collapse show">
        <form className="form">
          <div className="card-body border-top p-9">
            <div className="row">
              <div className="col-mb-12 col-10">
                <div className="row">
                  {/* Course Details */}
                  <div className="col-7 col-mb-12 mb-8">
                    <div className="mb-5">
                      <h3 className="fs-2">Course Details</h3>
                    </div>
                    <div className="mb-4">
                      <h4 className="m-0 fs-3">Course Title</h4>
                      <p className="fs-4 fw-light">
                        {formData.title}
                      </p>
                    </div>
                    <div className="mb-4">
                      <h4 className="m-0 fs-3">Course Status</h4>
                      <p className="fs-4 fw-light">
                        {formData.status}
                      </p>
                    </div>
                    <div className="mb-4">
                      <h4 className="m-0 fs-3">Group(s)</h4>
                      <p className="fs-4 fw-light text-capitalize">
                        {formData.groups.map((id, idx) => (
                          <span key={idx}>
                            {groupIdToTitle[id] || id}<br />
                          </span>
                        ))}
                      </p>
                    </div>
                    <div className="mb-4">
                      <h4 className="m-0 fs-3">Course Description</h4>
                      <p className="fs-4 fw-light">
                        {formData.description}
                      </p>
                    </div>
                  </div>
                  
                  <div className="col-7 col-mb-12 mb-1">
                    <div className="mb-5">
                      <h3 className="fs-2">Requirements and Outcomes</h3>
                    </div>
                    <div className="mb-6">
                      <h4 className="fs-3">Course Requirements</h4>
                      {formData.requirements.length > 0 ? (
                        <ul>
                          {formData.requirements.map((req) => (
                            <li
                              key={req.id}
                              className="fs-4 fw-light mb-4"
                            >
                              {req.text}
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="text-muted fs-5">No requirements added</p>
                      )}
                    </div>
                    
                    <div className="mb-6">
                      <h4 className="fs-3">Course Outcomes</h4>
                      {formData.outcomes.length > 0 ? (
                        <ul>
                          {formData.outcomes.map((outcome) => (
                            <li
                              key={outcome.id}
                              className="fs-4 fw-light mb-4"
                            >
                              {outcome.text}
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="text-muted fs-5">No outcomes added</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          {/* Card Footer */}
          <div className="card-footer d-flex justify-content-between py-6 px-9">
            <button
              type="button"
              className="btn btn-light me-4"
              onClick={prevStep}
            >
              Previous
            </button>
            <button
              type="submit"
              className="btn theme-primary-button"
              disabled={isPending}
              onClick={handleSubmit}
            >
              {isPending ? `Saving...` : isEditMode ? "Update Course" : "Create Course" }
            </button>
          </div>
          
          {isError && <p>Error: {(error as Error).message}</p>}
        </form>
      </div>
    </div>
  );
};
