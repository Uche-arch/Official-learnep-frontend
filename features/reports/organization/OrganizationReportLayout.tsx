"use client";

import { useAuthData } from "@/features/auth/hooks/useAuthData";
import Timeline from "@/features/reports/organization/Timeline";
import Overview from "@/features/reports/organization/Overview";
import ReportLayout from "@/features/reports/shared/ReportLayout";

export default function OrganizationReportLayout() {
  const { organization } = useAuthData();
  
  return (
    <ReportLayout
      title={organization?.name || "Unidentified Company"}
      description="This group is all about those who are interested in learning to use python programming
                            as their transforming tool to provide solutions to problems."
      storageKey="org-report-tab"
      stats={[
        { label: "Completion Rate", value: "70", trend: "up", suffix: "%" },
        { label: "Completed Courses", value: "20", trend: "down" },
        { label: "Courses in progress", value: "12", trend: "up", },
        { label: "Courses paused", value: "15", trend: "up", },
        { label: "Training Time", value: "0h 0m", trend: "up", },
      ]}
      tabs={[
        { key: "overview", label: "Overview", component: <Overview /> },
        { key: "timeline", label: "Timeline", component: <Timeline /> },
      ]}
    />
  );
}
