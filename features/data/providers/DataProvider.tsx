"use client";

import React from "react";
import { useAuthData } from "@/features/auth/hooks/useAuthData";
import { DataContext } from "@/features/data/context/DataContext";
import { useLoadAllGroups } from "@/features/groups/hooks/useGroup";

export function DataProvider({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuthData();
  
  // Fetch all groups
  const { data: groups = [] } = useLoadAllGroups({
    enabled: isAuthenticated,
  });
  
  const providers = {
    groups,
  };
  
  return (
    <DataContext.Provider value={providers}>
      {children}
    </DataContext.Provider>
  );
}