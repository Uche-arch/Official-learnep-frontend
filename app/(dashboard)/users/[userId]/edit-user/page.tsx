"use client";

import RoleGuard from "@/app/guards/RoleGuard";
import UserForm from "@/features/users/ui/pages/UserForm";

export default function EditUser() {
  return (
    <RoleGuard requiredRoles={["admin"]}>
      <UserForm />
    </RoleGuard>
  );
}
