"use client";

import React, {
  createContext,
  useContext,
  useLayoutEffect,
  useRef,
  type PropsWithChildren,
} from "react";
import { useSortable, defaultAnimateLayoutChanges } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { FaBars } from "react-icons/fa";
import { motion } from "framer-motion";

// Infer type from useSortable for full type safety
type SortableContextType = Pick<
  ReturnType<typeof useSortable>,
  "attributes" | "listeners"
>;

const ModuleDragHandleContext = createContext<SortableContextType | null>(null);

interface Props extends PropsWithChildren {
  moduleId: string;
  lockHeight?: boolean;
}

export default function ModuleDragHandle({
  moduleId,
  lockHeight,
  children,
}: Props) {
  const {
    setNodeRef,
    transform,
    transition,
    isDragging,
    attributes,
    listeners,
  } = useSortable({
    id: moduleId,
    animateLayoutChanges: defaultAnimateLayoutChanges,
  });
  
  const itemRef = useRef<HTMLDivElement>(null);
  
  // Lock height to prevent jumps while dragging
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
      }}
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.25 }}
    >
      {/* Provide only listeners/attributes to the Handle */}
      <ModuleDragHandleContext.Provider value={{ attributes, listeners }}>
        <div ref={itemRef}>{children}</div>
      </ModuleDragHandleContext.Provider>
    </motion.div>
  );
}

ModuleDragHandle.Handle = function Handle() {
  const ctx = useContext(ModuleDragHandleContext);
  if (!ctx) return null;
  
  const { attributes, listeners } = ctx;
  
  return (
    <div {...attributes} {...listeners} className="cursor-grab ms-3">
      <FaBars className="text-muted fs-3" />
    </div>
  );
}
