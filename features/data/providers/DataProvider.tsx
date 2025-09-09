"use client";

import React from "react";
import { useQuery } from '@tanstack/react-query';
import { User } from "@/features/users/lib/types/userTypes";
import { DataContext } from "@/features/data/context/DataContext";
import { getCookieAccessToken } from "@/features/auth/stores/tokenStore";
import { getCurrentUserService } from "@/features/users/services/userServices";

export function DataProvider({ children }: { children: React.ReactNode }) {
  const { data: user, isFetched } = useQuery<User>({
    queryKey: ['user'],
    queryFn: getCurrentUserService,
    staleTime: 5 * 60 * 1000,
    enabled: !!getCookieAccessToken(),
  });
  
  const providers = {
    user,
    isFetched,
  };
  
  return (
    <DataContext.Provider value={providers}>
      {children}
    </DataContext.Provider>
  );
}