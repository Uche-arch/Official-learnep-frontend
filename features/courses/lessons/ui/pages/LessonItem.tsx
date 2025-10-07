"use client";

import { CSS } from "@dnd-kit/utilities";
import { FaBars } from "react-icons/fa";
import { MoreVertical } from "lucide-react";
import { useSortable } from "@dnd-kit/sortable";
import { LESSON_ICONS } from "@/features/courses/lessons/lib/config/LessonsConfig";
import { useModuleData } from "@/features/courses/modules/hooks/useModuleData";
import { ModuleData } from "@/features/courses/modules/lib/types/moduleType";
import { LessonData } from "@/features/courses/lessons/lib/types/lessonType";

interface LessonItemProps {
  lesson: LessonData;
  deleteLesson: (lessonId: string) => void;
  courseModule: ModuleData;
}

export default function LessonItem({lesson, courseModule}: LessonItemProps) {
  const { activeModuleId, activeLessonId, handleLessonClick } = useModuleData();
  
  const isActive = activeModuleId === courseModule.id && activeLessonId === lesson.id;
  
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: lesson.id });
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    backgroundColor: isActive ? "#f1f1f1" : "#ffffff"
  };
  
  const IconComponent = LESSON_ICONS[lesson.type];
  
  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      className="d-flex justify-content-between cursor-default p-2 ps-3 border-0 rounded-0 mb-1 subtopic-item"
      onClick={() => handleLessonClick(courseModule.id, lesson.id)}
    >
      <span {...listeners} className="drag-icon-wrapper align-self-center ms-1 me-5 position-relative d-inline-block">
        <span className="default-icon-wrapper position-absolute top-0 start-0">
          <IconComponent />
        </span>
        <FaBars className="text-muted fs-3 hover-icon cursor-grab align-self-center position-absolute top-0 start-0" />
      </span>
      
      <div className="d-flex gap-3 justify-content-between flex-grow-1">
        <span className="align-self-center fs-4 cursor-pointer" style={{ lineHeight: "1.2", color: "#4B5675" }}>
            <span className="fst-italic">{lesson.isDraft ? `[draft]` : ``}</span>&nbsp;
          {lesson.title || `Topic ${lesson.index + 1} is ${lesson.type} content`}
        </span>
        
        <span className="fs-6 text-danger p-1 me-2 icon-hidden">
          <MoreVertical className="cursor-pointer text-gray-600" />
        </span>
      </div>
    </div>
  );
};
