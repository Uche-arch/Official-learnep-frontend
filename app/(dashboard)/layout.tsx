import React from "react";
import { cookies } from 'next/headers';
import { HydrationBoundary, QueryClient, dehydrate } from '@tanstack/react-query';
import { redirect } from 'next/navigation';
import { ROUTES } from "@/lib/constants/routes";
import { jwtDecode } from "jwt-decode";
import { getCurrentUser } from "@/features/data/lib/getCurrentUser";
import { getCurrentOrganization } from "@/features/data/lib/getCurrentOrganization";
import { getRoles } from "@/features/data/lib/getRoles";
import { getPermissions } from "@/features/data/lib/getPermissions";
import DashboardClientLayout from "@/components/dashboard/layout/DashboardClientLayout";

// Helper function to check JWT expiration
const isTokenExpired = (token: string): boolean => {
  try {
    const decodedToken = jwtDecode(token);
    if (!decodedToken.exp) {
      return false;
    }
    const currentTime = Date.now() / 1000;
    return decodedToken.exp < currentTime;
  } catch (e) {
    console.error(e);
    return true;
  }
};

async function prefetchData() {
  const queryClient = new QueryClient();
  const cookieStore = await cookies();
  
  const accessToken = cookieStore.get("access")?.value ?? null;
  
  // If there are no tokens at all, return an empty client
  if (!accessToken) {
    return queryClient;
  }
  
  // If a valid access token exists, prefetch the data
  if (accessToken && !isTokenExpired(accessToken)) {
    try {
      await queryClient.prefetchQuery({
        queryKey: ['currentUser'],
        queryFn: () => getCurrentUser(accessToken),
      });
    } catch (error) {
      console.error("Failed to prefetch user data:", error);
    }
    
    try {
      await queryClient.prefetchQuery({
        queryKey: ['currentOrganization'],
        queryFn: () => getCurrentOrganization(accessToken),
      });
    } catch (error) {
      console.error("Failed to prefetch organization data:", error);
    }
    
    try {
      await queryClient.prefetchQuery({
        queryKey: ['roles'],
        queryFn: () => getRoles(accessToken),
      });
    } catch (error) {
      console.error("Failed to prefetch all roles data:", error);
    }
    
    try {
      await queryClient.prefetchQuery({
        queryKey: ['permissions'],
        queryFn: () => getPermissions(accessToken),
      });
    } catch (error) {
      console.error("Failed to prefetch all permissions data:", error);
    }
  }
  
  return queryClient;
}

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const queryClient = await prefetchData();
  const userData = queryClient.getQueryData(['user']);
  
  if (!userData) {
    // redirect(ROUTES.AUTH.SIGNIN);
  }
  
  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <DashboardClientLayout>
        {children}
      </DashboardClientLayout>
    </HydrationBoundary>
  );
};