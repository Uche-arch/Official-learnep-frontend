"use client";

import { lazy, Suspense, useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ROUTES } from "@/lib/constants/routes";
import LeftSide, { MainTab } from "@/features/social_learning/shared/LeftSide";
import RightSide from "@/features/social_learning/shared/RightSide";

// Lazy‑load the tabs
const Feed  = lazy(() => import("@/features/social_learning/community/Feed"));
const Members   = lazy(() => import("@/features/social_learning/community/Members"));
const Sessions  = lazy(() => import("@/features/social_learning/community/Sessions"));

export const STORAGE_KEY = "community-active-tab";

export default function CommunityLayout() {
  const raw = sessionStorage.getItem(STORAGE_KEY);
  let initialTab: MainTab = "feeds"; // fallback
  
  if (raw) {
    try {
      const { tab, ts } = JSON.parse(raw);
      if (Date.now() - ts < 1800000) initialTab = tab;
      else sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      sessionStorage.removeItem(STORAGE_KEY);
    }
  }
  const [activeTab, setActiveTab] = useState<MainTab>(initialTab);
  
  /* Keep sessionStorage in sync */
  useEffect(() => {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify({
      tab: activeTab,
      ts: Date.now()
    }));
    
  }, [activeTab]);
  
  const router = useRouter();
  const pathname = usePathname();
  
  const handleTabSelect = (tab: MainTab) => {
    // Switch the center panel
    setActiveTab(tab);
    
    // Make sure we're on /social-learning/community
    if (pathname !== ROUTES.DASHBOARD.SOCIAL_LEARNING.COMMUNITY) {
      router.push(ROUTES.DASHBOARD.SOCIAL_LEARNING.COMMUNITY);
    }
  };
  
  const handleSpaceSelect = (id: string) => {
    if (pathname !== ROUTES.DASHBOARD.SOCIAL_LEARNING.SPACES({ query: { gid: id }})) {
      router.push(ROUTES.DASHBOARD.SOCIAL_LEARNING.SPACES({ query: { gid: id }}));
    }
  }
  
  // Render the center column that corresponds to the chosen tab
  const renderCenter = () => {
    switch (activeTab) {
      case "members":
        return (
          <Suspense fallback={<p className="py-10 w-100 text-center">Loading sessions…</p>}>
            <Members />
          </Suspense>
        )
      case "sessions":
        return (
          <Suspense fallback={<p className="py-10 w-100 text-center">Loading sessions…</p>}>
            <Sessions />
          </Suspense>
        );
      default:
        return (
          <Suspense fallback={<p className="py-10 w-100 text-center">Loading sessions…</p>}>
            <Feed />
          </Suspense>
        );
    }
  };
  
  return (
    <>
      <div className="app-content flex-column-fluid">
        <div className="app-container">
          <div className="d-flex flex-row">
            {/* Left Side */}
            <LeftSide
              activeTab={activeTab}
              onSelectTab={handleTabSelect}
              activeSpaceId={null}
              onSelectSpace={handleSpaceSelect}
            />
            
            {/* Middle Space */}
            {renderCenter()}
            
            {/* Right Side */}
            <RightSide />
          </div>
        </div>
      </div>
    </>
  );
}
