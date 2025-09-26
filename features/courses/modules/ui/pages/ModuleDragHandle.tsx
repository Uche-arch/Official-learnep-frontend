"use client";

import React, { useLayoutEffect, useRef } from "react";
import { useSortable, defaultAnimateLayoutChanges } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { FaBars } from "react-icons/fa";
import { motion } from "framer-motion";

interface Props {
  moduleId: string;
  lockHeight?: boolean;
  children: React.ReactNode;
}

export default function ModuleDragHandle({ moduleId, lockHeight, children }: Props) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: moduleId,
    animateLayoutChanges: defaultAnimateLayoutChanges,
  });
  
  const itemRef = useRef<HTMLDivElement>(null);
  
  // lock height when dragging to prevent jumpy items
  useLayoutEffect(() => {
    const node = itemRef.current;
    if (!node) return;
    
    if (lockHeight) {
      node.style.height = `${node.scrollHeight}px`;
      node.style.overflow = "hidden";
    } else {
      node.style.height = "auto";
      node.style.overflow = "unset";
    }
  }, [lockHeight]);
  
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };
  
  return (
    <motion.div
      ref={setNodeRef}
      style={{
        ...style,
        opacity: isDragging ? 0.6 : 1,
        cursor: "grab",
      }}
      {...attributes}
      {...listeners}
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.25 }}
    >
      <div ref={itemRef}>{children}</div>
    </motion.div>
  );
}

ModuleDragHandle.Handle = function Handle(
  props: React.HTMLAttributes<HTMLDivElement>
) {
  return (
    <div {...props} className="cursor-grab ms-3">
      <FaBars className="text-muted fs-3" />
    </div>
  );
};
