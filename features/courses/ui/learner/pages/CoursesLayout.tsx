"use client";

import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import clsx from "clsx";
import { motion, AnimatePresence } from "framer-motion";

type Tab = {
  key: string;
  label: string;
  component: React.ReactNode;
};

type LayoutRibbonProps = {
  tabs?: Tab[];
  stats: {
    label: string;
    value: string;
    trend: "up" | "down";
    suffix?: string;
  }[];
  storageKey: string;
};

const STORAGE_EXPIRY = 30 * 60 * 1000; // 30 minutes

export default function CoursesLayout({
  tabs,
  stats,
  storageKey,
}: LayoutRibbonProps) {
  const [activeTabKey, setActiveTabKey] = useState<string>();
  const [isClient, setIsClient] = useState(false);
  const scrollAnchorRef = useRef<HTMLDivElement>(null);
  
  // Wait until client-side hydration
  useEffect(() => {
    setIsClient(true);
  }, []);
  
  // Load tab only after the client is ready
  useEffect(() => {
    if (!isClient || !tabs?.length) return;
    
    const stored = sessionStorage.getItem(storageKey);
    if (stored) {
      try {
        const { value, expiry } = JSON.parse(stored);
        if (Date.now() < expiry && tabs.some((t) => t.key === value)) {
          setActiveTabKey(value);
          return;
        }
      } catch {
        // ignore corrupted storage
      }
    }
    
    // fallback to first tab
    setActiveTabKey(tabs[0].key);
  }, [isClient, storageKey, tabs]);
  
  useLayoutEffect(() => {
    if (scrollAnchorRef.current) {
      scrollAnchorRef.current.focus({ preventScroll: true });
    }
  }, [activeTabKey]);
  
  // Store to sessionStorage on change
  useEffect(() => {
    if (!activeTabKey) return;
    sessionStorage.setItem(
      storageKey,
      JSON.stringify({ value: activeTabKey, expiry: Date.now() + STORAGE_EXPIRY })
    );
  }, [activeTabKey, storageKey]);
  
  if (!isClient || !activeTabKey) return null; // Prevent SSR mismatch
  
  const activeTab = tabs?.find((t) => t.key === activeTabKey);
  
  return (
    <div>
      {/* Header */}
      <div className="card mb-8 mb-xxl-8">
        <div className="card-header pt-6 px-6 pb-0">
          <div className="d-flex flex-column">
            <div className="d-flex flex-wrap flex-sm-nowrap">
              <div className="flex-grow-1">
                <div className="d-flex flex-wrap flex-stack">
                  <div className="d-flex flex-wrap">
                    {stats.map((stat, i) => (
                      <div
                        key={i}
                        className="border border-gray-300 border-dashed rounded min-w-125px py-3 px-4 me-6 mb-3"
                      >
                        <div className="d-flex align-items-center">
                          <i
                            className={clsx(
                              `ki-duotone ki-arrow-${stat.trend} fs-3 me-2`,
                              stat.trend === "up" ? "text-primary" : "text-danger"
                            )}
                          />
                          <div className="fs-2 fw-bold">
                            {stat.value}
                            {stat.suffix || ""}
                          </div>
                        </div>
                        <div className="fw-semibold fs-6 text-gray-500">
                          {stat.label}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
            
            {/* Tabs */}
            <ul className="nav nav-tabs-custom fw-bold">
              {tabs?.map((tab) => (
                <li key={tab.key} className="nav-item mt-2">
                  <button
                    type="button"
                    className={clsx(
                      "nav-link",
                      tab.key === activeTabKey && "active"
                    )}
                    onClick={() => setActiveTabKey(tab.key)}
                  >
                    {tab.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
      
      {/* Content */}
      <div className="mb-20" ref={scrollAnchorRef} tabIndex={-1} aria-hidden="true">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTabKey}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
          >
            {activeTab?.component}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
