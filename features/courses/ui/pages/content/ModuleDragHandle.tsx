"use client";

import React, { useLayoutEffect, useRef } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { FaBars } from "react-icons/fa";

interface Props {
  moduleId: string;
  lockHeight?: boolean;
  children: React.ReactNode;
}

export default function ModuleDragHandle({ moduleId, lockHeight, children }: Props) {
  const { attributes, setNodeRef, transform, transition } =
    useSortable({ id: moduleId });
  
  const itemRef = useRef<HTMLDivElement>(null);
  
  // lock height when dragging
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
  
  const style = { transform: CSS.Transform.toString(transform), transition };
  
  return (
    <div ref={setNodeRef} style={style} {...attributes}>
      <div ref={itemRef}>{children}</div>
    </div>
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
