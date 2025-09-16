"use client";

import { useAuthData } from "@/features/auth/hooks/useAuthData";
import GroupsList from "@/features/groups/ui/pages/GroupsList";
import LearnerGroupsList from "@/features/groups/ui/pages/learner/GroupsList";

export default function Groups() {
  const { viewAsRole } = useAuthData();
  
  if (viewAsRole === 'learner') return <LearnerGroupsList />;
  return <GroupsList />;
};
