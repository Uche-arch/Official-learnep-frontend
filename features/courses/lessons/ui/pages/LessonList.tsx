"use client";

import { closestCenter, DndContext, DragEndEvent } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { useModuleData } from "@/features/courses/modules/hooks/useModuleData";
import { useModuleStore } from "@/features/courses/modules/stores/moduleStore";
import LessonItem from "@/features/courses/lessons/ui/pages/LessonItem";

interface LessonListProps {
  courseId: string;
  moduleId: string;
}

export default function LessonList({ courseId, moduleId }: LessonListProps) {
  const { activeLessonId, setActiveLessonId } = useModuleData();
  
  const getModuleById = useModuleStore.getState().getModuleById;
  const setModules = useModuleStore.getState().setModules;
  const deleteLesson = useModuleStore.getState().deleteLesson;
  
  const courseModule = getModuleById(courseId, moduleId);
  
  if (!courseModule) return;
  
  // Handle drag end event
  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    
    const courseModule = getModuleById(courseId, moduleId);
    if (!courseModule) return;
    
    const updatedLessons = [...courseModule.lessons];
    const oldIndex = updatedLessons.findIndex(st => st.id === active.id);
    const newIndex = updatedLessons.findIndex(st => st.id === over.id);
    
    if (oldIndex !== -1 && newIndex !== -1) {
      const [movedItem] = updatedLessons.splice(oldIndex, 1);
      updatedLessons.splice(newIndex, 0, movedItem);
      
      const reIndexedLessons = updatedLessons.map((st, idx) => ({
        ...st,
        index: idx,
      }));
      
      setModules(prev => {
        const updated = new Map(prev);
        const courseModules = updated.get(courseId);
        if (!courseModules) return updated;
        
        const existing = courseModules.get(moduleId);
        if (!existing) return updated;
        
        const updatedModule = { ...existing, lessons: reIndexedLessons };
        const updatedCourseModules = new Map(courseModules);
        updatedCourseModules.set(moduleId, updatedModule);
        
        updated.set(courseId, updatedCourseModules);
        return updated;
      });
    }
  };
  
  // Handle deleting of a Lesson
  const deleteAndHandleActive = (courseModuleId: string, subTopicId: string) => {
    const lessons = courseModule.lessons;
    const deletedIndex = lessons.findIndex(st => st.id === subTopicId);
    
    // Call the store deletion function
    deleteLesson(courseId, courseModuleId, subTopicId);
    
    // Get an updated list after deletion
    const updated = getModuleById(courseId, courseModuleId)?.lessons ?? [];
    
    let newActiveLessonId: string | null = null;
    
    if (activeLessonId === subTopicId) {
      if (updated.length > 0) {
        if (deletedIndex < updated.length) {
          newActiveLessonId = updated[deletedIndex].id;
        } else {
          newActiveLessonId = updated[deletedIndex - 1]?.id ?? null;
        }
      }
    } else {
      newActiveLessonId = activeLessonId;
    }
    
    setActiveLessonId(newActiveLessonId);
  };
  
  return (
    <DndContext collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext items={courseModule.lessons.map(le => le.id)} strategy={verticalListSortingStrategy}>
        {courseModule.lessons.map((lesson) => (
          <LessonItem
            key={lesson.id}
            lesson={lesson}
            deleteLesson={() => deleteAndHandleActive(courseModule.id, lesson.id)}
            courseModule={courseModule}
          />
        ))}
      </SortableContext>
    </DndContext>
  );
};
