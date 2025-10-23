"use client";

import userImage from "@/public/assets/media/avatars/300-1.jpg"
import {useUserStore} from "@/features/users/stores/userStore";
import ReportLayout from "@/features/reports/shared/ReportLayout";
import {useParams} from "next/navigation";
import Overview from "@/features/reports/users/Overview";

export default function UserReportLayout() {
  const params = useParams();
  const userId = params.userId as string;
  
  const user = useUserStore((state) => state.getUserById(userId));
  
  return (
    <>
      <ReportLayout
        title={user ? `${user.firstName} ${user.lastName}` : "Unidentified"}
        image={userImage.src}
        width="180"
        description="This group is all about those who are interested in learning to use python programming
                            as their transforming tool to provide solutions to problems."
        storageKey="user-report-tab"
        stats={[
          { label: "Completion Rate", value: "70", trend: "up", suffix: "%" },
          { label: "Completed Courses", value: "20", trend: "down" },
          { label: "Courses in progress", value: "12", trend: "up", },
          { label: "Courses paused", value: "15", trend: "up", },
          { label: "Training Time", value: "0h 0m", trend: "up", },
        ]}
        tabs={[
          { key: "overview", label: "Overview", component: <Overview /> },
          { key: "groups", label: "Groups", component: <div>Space for groups</div> },
          { key: "courses", label: "Courses", component: <div>Space for courses</div> },
          { key: "activities", label: "Activities", component: <div>Space for activities</div> },
          { key: "timeline", label: "Timeline", component: <div>Space for timeline</div> },
        ]}
      />
    </>
  );
}
