"use client";

import RoleGuard from "@/app/guards/RoleGuard";
import GroupsList from "@/features/groups/ui/pages/GroupsList";
import LearnerGroupsList from "@/features/groups/ui/learner/pages/GroupsList";

export default function Groups() {
  return (
    <RoleGuard
      requiredRoles={["admin", "instructor", "learner"]}
      roleMap={{
        admin: <GroupsList />,
        instructor: <GroupsList />,
        learner: <LearnerGroupsList />,
      }}
    />
  );
};
