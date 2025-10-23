"use client";

import { useParams } from "next/navigation";
import { useGroupStore } from "@/features/groups/stores/groupStore";
import Overview from "@/features/reports/groups/Overview";
import ReportLayout from "@/features/reports/shared/ReportLayout";

export default function GroupReportLayout() {
  const params = useParams();
  const groupId = params.groupId as string;
  
  const group = useGroupStore((state) => state.getGroupById(groupId));
  
  return (
    <ReportLayout
      title={group ? group.title : "Unidentified Group"}
      description="This group is all about those who are interested in learning to use python programming
                            as their transforming tool to provide solutions to problems."
      storageKey="group-report-tab"
      stats={[
        { label: "Completion Rate", value: "70", trend: "up", suffix: "%" },
        { label: "Completed Courses", value: "20", trend: "down" },
        { label: "Courses in progress", value: "12", trend: "up", },
        { label: "Courses paused", value: "15", trend: "up", },
        { label: "Training Time", value: "0h 0m", trend: "up", },
      ]}
      tabs={[
        { key: "overview", label: "Overview", component: <Overview /> },
        { key: "users", label: "Users", component: <div>Space for users</div> },
        { key: "courses", label: "Courses", component: <div>Space for courses</div> },
        { key: "timeline", label: "Timeline", component: <div>Space for timeline</div> },
      ]}
    />
  );
}
