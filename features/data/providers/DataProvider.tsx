"use client";

import React from "react";
import { useAuthData } from "@/features/auth/hooks/useAuthData";
import { DataContext } from "@/features/data/context/DataContext";
import { useLoadAllUsers } from "@/features/users/hooks/useUsers";
import { useLoadAllGroups } from "@/features/groups/hooks/useGroup";

export function DataProvider({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, user } = useAuthData();
  
  // Fetch all users
  const { data: users = [] } = useLoadAllUsers({
    enabled: isAuthenticated && user?.role === "admin",
  });
  
  // Fetch all groups
  const { data: groups = [] } = useLoadAllGroups({
    enabled: isAuthenticated,
  });
  
  const providers = {
    users,
    groups,
  };
  
  return (
    <DataContext.Provider value={providers}>
      {children}
    </DataContext.Provider>
  );
}