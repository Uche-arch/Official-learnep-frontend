import React from "react";
import { HydrationBoundary, QueryClient, dehydrate } from '@tanstack/react-query';
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { ROUTES } from "@/lib/constants/routes";
import { User } from "@/features/users/lib/types/userTypes";
import DashboardClientLayout from "@/components/dashboard/layout/DashboardClientLayout";
import { jwtDecode } from "jwt-decode";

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

async function getCurrentUser(accessToken: string): Promise<User> {
  const host = (await headers()).get('host') || '';
  const apiUrl = `https://${host}/api/v1/user/me/`;
  
  try {
    const response = await fetch(apiUrl, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      cache: 'no-store',
    });
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error('API Error Response:', errorText, response.status);
    }
    
    return await response.json();
    
  } catch (error) {
    console.error('Error in getCurrentUser:', error);
    throw error;
  }
}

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
        queryKey: ['user'],
        queryFn: () => getCurrentUser(accessToken),
      });
    } catch (error) {
      console.error("Failed to prefetch user data:", error);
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