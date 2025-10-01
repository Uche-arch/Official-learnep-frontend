"use client";

import React, { useMemo } from "react";
import { useAuthData } from "@/features/auth/hooks/useAuthData";
import { DataContext } from "@/features/data/context/DataContext";
import { useLoadAllUsers } from "@/features/users/hooks/useUsers";
import { useLoadAllGroups } from "@/features/groups/hooks/useGroup";

export function DataProvider({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, user } = useAuthData();
  const role = user?.role;
  
  console.log("DataProvider mounted");
  
  const isAdmin = useMemo(
    () => isAuthenticated && role === "admin",
    [isAuthenticated, role]
  );
  
  // Fetch all users
  const { users = [] } = useLoadAllUsers({
    enabled: isAdmin,
  });
  
  // Fetch all groups
  const { groups = [] } = useLoadAllGroups({
    enabled: isAuthenticated,
  });
  
  const providers = React.useMemo(
    () => ({
      users,
      groups
    }),
    [users, groups]
  );
  
  return (
    <DataContext.Provider value={providers}>
      {children}
    </DataContext.Provider>
  );
}