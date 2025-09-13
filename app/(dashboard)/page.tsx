"use client";

import { useAuthData } from "@/features/auth/hooks/useAuthData";
import Dashboard from "@/components/dashboard/pages/home/Dashboard";
import LearnerDashboard from "@/components/dashboard/pages/home/learner/Dashboard";

export default function Home() {
  const { viewAsRole } = useAuthData();
  
  if (viewAsRole === "learner") return <LearnerDashboard />
  return <Dashboard />
};
