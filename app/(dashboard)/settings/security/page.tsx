"use client";

import RoleGuard from "@/app/guards/RoleGuard";
import SecuritySettingsLayout from "@/features/settings/security/ui/SecuritySettingsLayout";

export default function SecuritySettings() {
  return (
    <RoleGuard requiredRoles={["admin"]}>
      <SecuritySettingsLayout />
    </RoleGuard>
  );
}
