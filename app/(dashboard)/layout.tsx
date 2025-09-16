import React from "react";
import { HydrationBoundary, dehydrate } from '@tanstack/react-query';
import { prefetchData } from "@/features/data/lib/prefetchData";
import DashboardClientLayout from "@/components/dashboard/layout/DashboardClientLayout";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { queryClient } = await prefetchData();
  
  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <DashboardClientLayout>
        {children}
      </DashboardClientLayout>
    </HydrationBoundary>
  );
};
