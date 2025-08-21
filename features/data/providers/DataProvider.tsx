import React from "react";
import { useAuthData } from "@/features/auth/hooks/useAuthData";
import { DataContext } from "@/features/data/context/DataContext";
import { useGetUserById, useLoadAllUsers } from "@/features/users/hooks/useUsers";
import { useLoadAllOrganizations } from "@/features/organization/hooks/useOrganization";

export function DataProvider({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, userId, role } = useAuthData();
  
  // Fetch all organizations
  const { data: organizations } = useLoadAllOrganizations({
    enabled: isAuthenticated && role === "admin",
  });
  
  // Fetch all users
  const { data: users = [] } = useLoadAllUsers({
    enabled: isAuthenticated && role === 'admin',
  });
  
  // Fetch user data
  const { data: user } = useGetUserById(userId!, {
    enabled: isAuthenticated && Boolean(userId),
  });
  
  const providers = {
    organizations,
    users,
    user,
  };
  
  return (
    <DataContext.Provider value={providers}>
      {children}
    </DataContext.Provider>
  );
}
