import RoleGuard from "@/app/guards/RoleGuard";
import OrganizationReportLayout from "@/features/reports/organization/OrganizationReportLayout";

export default function OrganizationReport() {
  return (
    <RoleGuard requiredRoles={["admin", "instructor", "learner"]}>
      <OrganizationReportLayout />
    </RoleGuard>
  );
}
