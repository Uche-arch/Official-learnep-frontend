"use client";

import { useLayoutEffect, useRef, useState, useMemo } from "react";
import toTitleCase from "@/lib/utils/toTitleCase";
import { FaCog, FaPlus } from "react-icons/fa";
import {
  closestCenter,
  DndContext,
  DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors
} from "@dnd-kit/core";
import { arrayMove, SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { showToast } from "@/lib/managers/toastManager";
import {useLoadCourseModules, useSaveCourseModules} from "@/features/courses/modules/hooks/useModule";
import { useModuleData } from "@/features/courses/modules/hooks/useModuleData";
import { AnimatePresence, motion } from "framer-motion";
import { useModuleStore } from "@/features/courses/modules/stores/moduleStore";
import ModalManager, { ModalKeys } from "@/features/modals/ModalManager";
import Module from "@/features/courses/modules/ui/pages/Module";
import WebContent from "@/features/courses/ui/pages/content/web/WebContent";
import TextContent from "@/features/courses/ui/pages/content/text/TextContent";
import QuizContent from "@/features/courses/ui/pages/content/quiz/QuizContent";
import AudioContent from "@/features/courses/ui/pages/content/audio/AudioContent";
import ScormContent from "@/features/courses/ui/pages/content/scorm/ScormContent";
import VideoContent from "@/features/courses/ui/pages/content/video/VideoContent";
import SurveyContent from "@/features/courses/ui/pages/content/survey/SurveyContent";
import DocSlideContent from "@/features/courses/ui/pages/content/document/DocSlideContent";
import LiveSessionContent from "@/features/courses/ui/pages/content/session/LiveSessionContent";
import AssignmentContent from "@/features/courses/ui/pages/content/assignment/AssignmentContent";

export default function ModuleListAndContent() {
  const addModule = useModuleStore((state) => state.addModule);
  const getModulesForCourse = useModuleStore((s) => s.getModulesForCourse);
  const setModulesForCourse = useModuleStore((state) => state.setModulesForCourse);
  const updateLessonTitle = useModuleStore((state) => state.updateLessonTitle);
  
  const [openModuleId, setOpenModuleId] = useState<string | null>(null);
  const [moduleTitle, setModuleTitle] = useState<string>("");
  const [activeModal, setActiveModal] = useState<ModalKeys | null>(null);
  
  const previousOpenModuleId = useRef<string | null>(null);
  
  const { course, getActiveModule, getActiveLesson } = useModuleData();
  
  const courseId = useMemo(() => course?.id || '', [course]);
  
  const activeModule = getActiveModule();
  const activeLesson = getActiveLesson();
  
  const { data: modulesData } = useLoadCourseModules(courseId);
  
  const modulesMap = useMemo(() => getModulesForCourse(courseId), [getModulesForCourse, courseId]);
  const courseModules = useMemo(() => {
    const storeModules = modulesMap ? Array.from(modulesMap.values()) : [];
    return storeModules.length > 0 ? storeModules : modulesData || [];
  }, [modulesMap, modulesData]);
  
  const { mutate: saveCourseModules, isPending } = useSaveCourseModules(course?.id);
  
  // Check for drafts in the course’s modules
  const hasDrafts = useMemo(
    () =>
      courseModules.some(
        (m) => m.isDraft || m.lessons.some((le) => le.isDraft)
      ),
    [courseModules]
  );
  
  // Function to handle adding a module
  const handleAddModule = () => {
    if (!moduleTitle.trim()) {
      showToast("Module title cannot be empty.", { type: "warning", autoClose: 3000 });
      setModuleTitle("");
      return;
    }
    
    if (!course?.id) {
      showToast("No course selected. Cannot add module.", { type: "error", autoClose: 3000 });
      return;
    }
    
    addModule(course.id, moduleTitle);
    setModuleTitle("");
  };
  
  // Function to handle when dragging starts
  const handleDragStart = () => {
    previousOpenModuleId.current = openModuleId;
    setOpenModuleId(null);
  };
  
  // Function to handle drag and drop reordering
  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id || !course?.id) return;
    
    const oldIndex = courseModules.findIndex((m) => m.id === active.id);
    const newIndex = courseModules.findIndex((m) => m.id === over.id);
    
    if (oldIndex === -1 || newIndex === -1) return;
    
    const reordered = arrayMove(courseModules, oldIndex, newIndex).map((m, idx) => ({
      ...m,
      index: idx,
    }));
    
    setModulesForCourse(course.id, reordered);
  };
  
  // Save course modules
  const handleSaveCourseModules = () => {
    saveCourseModules();
  };
  
  // Dynamically make textarea longer based on content
  const resizeTextArea = (element: HTMLTextAreaElement) => {
    element.style.height = "auto";
    element.style.height = `${element.scrollHeight}px`;
  };
  
  // dnd-kit sensors
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor)
  );
  
  // Auto resize after each render
  useLayoutEffect(() => {
    document.querySelectorAll<HTMLTextAreaElement>(".module-title").forEach(resizeTextArea);
  }, [moduleTitle]);
  
  if (!course) return null;
  
  return (
    <div className="col-12">
      <div className="row" style={{ minHeight: "calc(100vh - 240px)" }}>
        {/* Left side - Module List */}
        <div className="col-md-4 mb-8">
          <div className="card h-100">
            
            {/* Card Header - Course Title and Details */}
            <div className="border-0 py-5 px-6">
              <div className="align-items-start flex-column">
                <h3 className="fw-bold fs-2 mb-1">
                  {course.title || "No title"}
                </h3>
                <span className="text-muted mt-1 fw-semibold fs-6">
                  {course.description || "No description"}
                </span>
              </div>
            </div>
            
            <div className="card-body py-7 px-6">
              {/* Modules Section */}
              <div className="d-flex flex-row align-items-center justify-content-between w-100 mb-2">
                <h3 className="fs-3 mb-0">Modules</h3>
                <FaCog
                  className="fs-3 cursor-pointer rotate-on-hover"
                  style={{ color: "#99A1B7" }}
                  onClick={() => setActiveModal("inCourseSettings")}
                />
              </div>
              
              <div className="row">
                {/* Module Item Title */}
                <div className="col-12 d-flex mb-6">
                  <textarea
                    value={toTitleCase(moduleTitle)}
                    placeholder="Module Title"
                    rows={1}
                    className="module-title form-control form-control-lg bg-light p-3 ps-4 shadow-none overflow-hidden resize-none fs-3 rounded-0 border-0"
                    onChange={(e) => setModuleTitle(e.target.value)}
                    onInput={(e) => resizeTextArea(e.currentTarget)}
                    onKeyDown={(e) => { if (e.key === "Enter") e.preventDefault(); }}
                    style={{ height: "auto", minHeight: "0px", lineHeight: "1.2" }}
                  ></textarea>
                  <button
                    type="button"
                    className="btn btn-success rounded-0 border-0"
                    onClick={handleAddModule}
                  >
                    <FaPlus className="fs-3" />
                  </button>
                </div>
                
                {/* Drag-and-Drop Context - Module Items */}
                {course.id && (
                  <DndContext sensors={sensors} collisionDetection={closestCenter} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
                    <SortableContext
                      items={courseModules.map((m) => m.id)}
                      strategy={verticalListSortingStrategy}
                    >
                      <AnimatePresence>
                        {courseModules.map((module) => (
                          <motion.div
                            key={module.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ duration: 0.25 }}
                          >
                            <Module
                              key={module.id}
                              courseId={course.id}
                              moduleId={module.id}
                              index={module.index}
                              isOpen={openModuleId === module.id}
                              onToggle={() =>
                                setOpenModuleId((prev) =>
                                  prev === module.id ? null : module.id
                                )
                              }
                              setOpenModuleId={setOpenModuleId}
                            />
                          </motion.div>
                        ))}
                      </AnimatePresence>
                    </SortableContext>
                  </DndContext>
                )}
              </div>
            </div>
            
            {/* Modal manager */}
            <ModalManager activeModal={activeModal} onClose={() => setActiveModal(null)} extraProps={{ courseId: course.id }} />
            
            {/* Save a Module with its Content */}
            <div className="mb-6 text-center">
              <button
                type="button"
                className="btn theme-primary-button fs-4 rounded-1"
                disabled={isPending || !hasDrafts}
                onClick={handleSaveCourseModules}
              >
                {isPending ? "Saving..." : "Save"}
              </button>
            </div>
          </div>
        </div>
        
        {/* Right Side - Content Based on Lesson Type */}
        <div className="col-md-8 mb-8">
          <div className="card mb-5 mb-xl-10 h-100">
            {activeLesson ? (
              <>
                {/* Content Header */}
                <div className="border-0 py-6 px-10">
                  <div className="d-flex align-items-center flex-grow-1">
                    <input
                      type="text"
                      value={toTitleCase(activeLesson.title) ?? ""}
                      className="form-control fw-bold border-0 bg-transparent text-gray-800 p-0 m-0 shadow-none rounded-0"
                      placeholder="Enter title here"
                      style={{ fontSize: "1.85rem" }}
                      onKeyDown={(e) => e.key === "Enter" && e.preventDefault()}
                      onChange={(e) => {
                        if (course?.id && activeModule) {
                          updateLessonTitle(course.id, activeModule.id, activeLesson.id, e.target.value);
                        }
                      }}
                    />
                  </div>
                </div>
                
                {/* Render different Content UI based on the Lesson type */}
                <div className="card-body border-top p-0">
                  {activeLesson.type === "text" && <TextContent />}
                  {activeLesson.type === "video" && <VideoContent />}
                  {activeLesson.type === "document" && <DocSlideContent />}
                  {activeLesson.type === "audio" && <AudioContent />}
                  {activeLesson.type === "quiz" && <QuizContent />}
                  {activeLesson.type === "assignment" && <AssignmentContent />}
                  {activeLesson.type === "survey" && <SurveyContent />}
                  {activeLesson.type === "web" && <WebContent />}
                  {activeLesson.type === "live" && <LiveSessionContent />}
                  {activeLesson.type === "scorm" && <ScormContent />}
                </div>
              </>
            ) : (
              <div className="card-body border-0 p-8">
                <p className="text-muted fs-4">Please select a lesson.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
