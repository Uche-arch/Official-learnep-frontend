"use client";

import { useContext } from "react";
import { ModuleContext } from "@/features/courses/modules/context/ModuleContext";

export const useModuleData = () => {
  const context = useContext(ModuleContext);
  
  if (!context) {
    throw new Error("useModules must be used within a ModulesProvider");
  }
  return context;
};