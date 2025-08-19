import React from "react";
import {useAuthData} from "@/features/auth/hooks/useAuthData";
import {DataContext} from "@/features/data/context/DataContext";

export function DataProvider({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, userId, role } = useAuthData();
  
  const providers = {
  
  }
  
  return (
    <DataContext.Provider value={providers}>
      {children}
    </DataContext.Provider>
  );
}
