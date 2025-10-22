"use client";

import { lazy, Suspense } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ROUTES } from "@/lib/constants/routes";
import { STORAGE_KEY } from "@/features/social_learning/community/CommunityLayout";
import RightSide from "@/features/social_learning/shared/RightSide";
import LeftSide, { MainTab } from "@/features/social_learning/shared/LeftSide";

const SpaceCenter = lazy(() => import("@/features/social_learning/spaces/SpaceCenter"));
const GroupSpace = lazy(() => import("@/features/social_learning/spaces/GroupSpace"));

export default function SpaceLayout() {
  const router = useRouter();
  const pathname = usePathname();
  
  const searchParams = useSearchParams();
  const gid = searchParams.get("gid");
  
  const handleTabSelect = (tab: MainTab) => {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify({
      tab: tab,
      ts: Date.now()
    }));
    
    // Make sure we're on /social-learning/community
    if (pathname !== ROUTES.DASHBOARD.SOCIAL_LEARNING.COMMUNITY) {
      router.push(ROUTES.DASHBOARD.SOCIAL_LEARNING.COMMUNITY);
    }
  };
  
  const handleSpaceSelect = (id: string) => {
    if (pathname !== ROUTES.DASHBOARD.SOCIAL_LEARNING.SPACES({ query: { gid: id } })) {
      router.push(ROUTES.DASHBOARD.SOCIAL_LEARNING.SPACES({ query: { gid: id } }));
    }
  };
  
  // Show a GroupSpace component if gid is set
  if (gid) {
    return (
      <Suspense fallback={<p className="py-10 w-100 text-center">Loading sessions…</p>}>
        <GroupSpace groupId={gid} />
      </Suspense>
    )
  }
  
  // SpaceCenter layout when no group is selected
  return (
    <>
      <div className="app-content flex-column-fluid">
        <div className="app-container">
          <div className="d-flex flex-row">
            {/* Left Side */}
            <LeftSide
              activeTab="spaces"
              onSelectTab={handleTabSelect}
              activeSpaceId={gid}
              onSelectSpace={handleSpaceSelect}
            />
            
            {/* Middle Space */}
            <Suspense fallback={<p className="py-10 w-100 text-center">Loading sessions…</p>}>
              <SpaceCenter />
            </Suspense>
            
            {/* Right Side */}
            <RightSide />
          </div>
        </div>
      </div>
    </>
  );
}
