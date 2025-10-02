"use client";

import React from "react";
import { useAuthData } from "@/features/auth/hooks/useAuthData";
import { DataContext } from "@/features/data/context/DataContext";
import { useLoadAllUsers } from "@/features/users/hooks/useUsers";
import { useLoadAllGroups } from "@/features/groups/hooks/useGroup";

export function DataProvider({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isAdmin } = useAuthData();
  
  useLoadAllUsers({ enabled: isAdmin });
  useLoadAllGroups({ enabled: isAuthenticated });
  
  return (
    <DataContext.Provider value={null}>
      {children}
    </DataContext.Provider>
  );
}
