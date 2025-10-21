import RoleGuard from "@/app/guards/RoleGuard";
import GroupReportLayout from "@/features/reports/groups/GroupReportLayout";

export default function GroupReport() {
  return (
    <RoleGuard requiredRoles={["admin", "instructor", "learner"]}>
      <GroupReportLayout />
    </RoleGuard>
  );
}
