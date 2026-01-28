"use client";

import RoleGuard from "@/app/guards/RoleGuard";
import UsersReportLayout from "@/features/reports/users/UsersReportLayout";

export default function UsersReport() {
  return (
    <RoleGuard requiredRoles={["admin", "instructor", "learner"]}>
      <UsersReportLayout />
    </RoleGuard>
  );
}
