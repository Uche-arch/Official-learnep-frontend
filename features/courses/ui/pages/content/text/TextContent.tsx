"use client";

import { useEffect, useState } from "react";
import { useModuleStore } from "@/features/courses/modules/stores/moduleStore";
import { isTextLesson } from "@/features/courses/lib/utils/typeGuards";
import { useModuleData } from "@/features/courses/modules/context/useModuleData";
import { useDebounceCallback } from "@/features/courses/lib/utils/useDebounce";

interface TextContentProps {
  paragraph: {
    id: string;
    content: string;
  }
}

export default function TextContent() {
  const updateLessonContent = useModuleStore((state) => state.updateLessonContent);
  
  const { course, getActiveModule, getActiveLesson } = useModuleData();
  const activeModule = getActiveModule();
  const activeLesson = getActiveLesson();
  
  const [content, setContent] = useState<string>(() => {
    if (activeLesson && isTextLesson(activeLesson)) {
      return activeLesson.content.paragraph.content ?? "";
    }
    return "";
  });
  
  useEffect(() => {
    if (activeLesson && isTextLesson(activeLesson)) {
      setContent(activeLesson.content.paragraph.content ?? "");
    }
  }, [activeLesson]);
  
  const debouncedUpdateContent = useDebounceCallback<[string]>((value) => {
    if (!course || !activeModule || !activeLesson || !isTextLesson(activeLesson)) return;
    
    const newContent: TextContentProps = {
      paragraph: {
        id: crypto.randomUUID(),
        content: value,
      },
    };
    
    updateLessonContent(
      course.id,
      activeModule.id,
      activeLesson.id,
      activeLesson.type,
      newContent
    );
  }, 500);
  
  return (
    <div className="px-0">
    
    </div>
  );
}
