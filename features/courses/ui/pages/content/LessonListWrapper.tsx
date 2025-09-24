"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import LessonList from "@/features/courses/ui/pages/content/LessonList";

interface Props {
  isOpen: boolean;
  lockHeight?: boolean;
  courseId: string;
  moduleId: string;
}

export default function LessonListWrapper({ isOpen, lockHeight, courseId, moduleId }: Props) {
  return (
    <AnimatePresence initial={false}>
      {(isOpen || lockHeight) && (
        <motion.div
          key="lessonList"
          initial={lockHeight ? false : { height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={lockHeight ? undefined : { height: 0, opacity: 0 }}
          transition={{ duration: 0.4, ease: "easeInOut" }}
          style={{ overflow: "hidden" }}
        >
          <LessonList courseId={courseId} moduleId={moduleId} />
        </motion.div>
      )}
    </AnimatePresence>
  );
};
