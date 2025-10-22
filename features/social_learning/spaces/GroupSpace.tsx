"use client";

import { lazy, Suspense } from "react";
import { useAuthData } from "@/features/auth/hooks/useAuthData";
import { useGroupStore } from "@/features/groups/stores/groupStore";
import RightSide from "@/features/social_learning/shared/RightSide";
import GroupSpaceLeft from "@/features/social_learning/spaces/GroupSpaceLeft";

// Lazy loading
const SpaceFeed = lazy(() => import("@/features/social_learning/spaces/SpaceFeed"));

interface GroupSpaceProps {
  groupId: string;
}

export default function GroupSpace({ groupId }: GroupSpaceProps) {
  const { user } = useAuthData();
  
  const getGroupById = useGroupStore((state) => state.getGroupById);
  const group = getGroupById(groupId);
  
  return (
    <>
      <div className="app-content flex-column-fluid">
        <div className="app-container">
          <div className="d-flex flex-row">
            {/* Left Side */}
            <GroupSpaceLeft group={group!} />
            
            {/* Central Space */}
            <Suspense fallback={<p className="py-10 w-100 text-center">Loading sessions…</p>}>
              <SpaceFeed user={user!} group={group!} />
            </Suspense>
            
            {/* Right Side */}
            <RightSide />
          </div>
        </div>
      </div>
    </>
  );
}
