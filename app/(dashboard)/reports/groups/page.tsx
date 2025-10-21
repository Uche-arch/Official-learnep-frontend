import RoleGuard from "@/app/guards/RoleGuard";
import GroupsReportLayout from "@/features/reports/groups/GroupsReportLayout";

export default function GroupsReport() {
  return (
    <RoleGuard requiredRoles={["admin", "instructor", "learner"]}>
      <GroupsReportLayout />
    </RoleGuard>
  );
}
