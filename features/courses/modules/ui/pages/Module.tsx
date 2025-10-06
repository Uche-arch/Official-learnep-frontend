import React from "react";
import { ChevronDown, MoreVertical } from "lucide-react";
import LessonModal from "@/features/courses/lessons/ui/pages/LessonModal";
import ModuleTitle from "@/features/courses/modules/ui/pages/ModuleTitle";
import ModuleDragHandle from "@/features/courses/modules/ui/pages/ModuleDragHandle";
import LessonListWrapper from "@/features/courses/lessons/ui/pages/LessonListWrapper";

interface ModuleItemProps {
  courseId: string;
  moduleId: string;
  index: number;
  isOpen: boolean;
  onToggle: () => void;
  setOpenModuleId: (id: string | null) => void;
  lockHeight?: boolean;
}

export default function ModuleItem({
  courseId,
  moduleId,
  index,
  isOpen,
  onToggle,
  setOpenModuleId,
  lockHeight,
}: ModuleItemProps) {
  return (
    <div className="position-relative mb-3">
      <ModuleDragHandle moduleId={moduleId} lockHeight={lockHeight}>
        <div className="bg-light border-0 rounded-0 mb-1 cursor-default d-flex align-items-center module-item">
          {/* Drag a handle */}
          <ModuleDragHandle.Handle />
          
          {/* Module Title */}
          <div className="ms-3 me-6 flex-grow-1">
            <ModuleTitle courseId={courseId} moduleId={moduleId} index={index} />
          </div>
          
          {/* Actions */}
          <div className="d-flex align-items-center justify-content-between me-2">
            <LessonModal
              courseId={courseId}
              moduleId={moduleId}
              setOpenModuleId={setOpenModuleId}
            />
            
            <MoreVertical className="cursor-pointer text-gray-600 ms-1" />
            
            {/* Chevron */}
            <span className="cursor-pointer" onClick={onToggle}>
              <ChevronDown
                size={25}
                style={{ color: "#99A1B7", transition: "0.3s" }}
                className={isOpen ? "rotate-180" : ""}
              />
            </span>
          </div>
        </div>
        
        {/* Lessons */}
        <LessonListWrapper
          isOpen={isOpen}
          lockHeight={lockHeight}
          courseId={courseId}
          moduleId={moduleId}
        />
      </ModuleDragHandle>
    </div>
  );
};
