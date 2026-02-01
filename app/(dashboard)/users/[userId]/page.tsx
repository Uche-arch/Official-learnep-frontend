"use client";

import RoleGuard from "@/app/guards/RoleGuard";
import User from "@/features/users/ui/pages/User";

export default function ViewUser() {
  return (
    <RoleGuard requiredRoles={["admin", "instructor", "learner"]}>
      <User />
    </RoleGuard>
  );
}
