"use client";

import React, { useState } from "react";
import { MenuContext } from "@/features/menu/context/MenuContext";

export function MenuProvider({ children }: { children: React.ReactNode }) {
  const [activeMenu, setActiveMenu] = useState<string | null>("home");
  
  const providers = {
    activeMenu,
    setActiveMenu
  };
  
  return (
    <MenuContext.Provider value={providers}>
      {children}
    </MenuContext.Provider>
  );
}
