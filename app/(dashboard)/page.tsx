"use client";

import RoleGuard from "@/app/guards/RoleGuard";
import Dashboard from "@/components/dashboard/pages/home/Dashboard";
import LearnerDashboard from "@/components/dashboard/pages/home/learner/Dashboard";

export default function Home() {
  return (
    <RoleGuard
      requiredRoles={["admin", "instructor", "learner"]}
      roleMap={{
        admin: <Dashboard />,
        instructor: <Dashboard />,
        learner: <LearnerDashboard />,
      }}
    />
  );
};
