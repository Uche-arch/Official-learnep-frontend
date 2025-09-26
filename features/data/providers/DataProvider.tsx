"use client";

import React from "react";
import { useAuthData } from "@/features/auth/hooks/useAuthData";
import { DataContext } from "@/features/data/context/DataContext";
import { useLoadAllUsers } from "@/features/users/hooks/useUsers";
import { useLoadAllGroups } from "@/features/groups/hooks/useGroup";

export function DataProvider({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, user } = useAuthData();
  const role = user?.role;
  
  // Fetch all users
  const { users = [] } = useLoadAllUsers({
    enabled: isAuthenticated && role === "admin",
  });
  
  // Fetch all groups
  const { groups = [] } = useLoadAllGroups({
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