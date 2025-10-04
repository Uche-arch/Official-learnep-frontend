"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Module } from "@/features/courses/modules/lib/types/moduleType";
import { LESSON_ICONS } from "@/features/courses/lessons/lib/config/LessonsConfig";

interface Props {
  modules: Module[];
}

export default function ModuleListAndContent({ modules }: Props) {
  const [openModule, setOpenModule] = useState<number | null>(0);
  const [heights, setHeights] = useState<number[]>([]);
  
  const contentRefs = useRef<Record<number, HTMLDivElement | null>>({});
  
  useLayoutEffect(() => {
    const newHeights = modules.map((_, idx) => contentRefs.current[idx]?.scrollHeight || 0);
    setHeights(newHeights);
  }, [modules]);
  
  const toggleModule = (index: number) => {
    setOpenModule(openModule === index ? null : index);
  };
  
  return (
    <>
      {modules?.map((module, index) => {
        const isOpen = openModule === index;
        
        return (
          <div
            key={index}
            className={`${index == 0 ? "mt-6" : "mt-2"} border rounded overflow-hidden`}
          >
            {/* Module Accordion */}
            <div
              className="d-flex justify-content-between align-items-center px-6 py-3 bg-light"
              onClick={() => toggleModule(index)}
              style={{ cursor: "pointer", backgroundColor: "#F1F1F4" }}
            >
              <div>
                <div className="text-muted fs-6">Module {index + 1}</div>
                <div className="fw-semibold fs-3">{module.title}</div>
              </div>
              <span className={`fw-bold fs-2 ${isOpen ? "text-danger" : "text-success"}`}>
                {isOpen ? "–" : "+"}
              </span>
            </div>
            
            {/* List of Course Content */}
            <AnimatePresence initial={false}>
              {isOpen && module.lessons && (
                <motion.div
                  key="content"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: heights[index] || "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.4, ease: "easeInOut" }}
                  style={{ overflow: "hidden" }}
                >
                  <div
                    ref={(el) => {
                      contentRefs.current[index] = el;
                    }}
                    className="px-6 py-6"
                  >
                    {/* List of lessons and their icons */}
                    <ul className="list-unstyled mb-0">
                      {module.lessons.map((topic, i) => (
                        <li key={i} className={`${i === 0 ? "mt-0" : "mt-6"} fs-5" +
                          " d-flex gap-8 align-items-center text-gray-700`}>
                          <span className="text-center" style={{lineHeight: "1", width: "25px"}}>
                            {LESSON_ICONS[topic.type]()}
                          </span>
                          
                          <span className="fw-light text-gray-800" style={{lineHeight: "1", fontSize: "1.4rem"}}>
                            {`${i + 1}. ${topic.title}`}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </>
  );
};
