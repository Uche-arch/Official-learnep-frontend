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

const STORAGE_EXPIRY = 30 * 60 * 1000; // 30 minutes in ms

export default function CoursesLayout({
  tabs,
  stats,
  storageKey,
}: LayoutRibbonProps) {
  const [activeTabKey, setActiveTabKey] = useState<string | undefined>(
    tabs?.[0]?.key
  );
  
  const scrollAnchorRef = useRef<HTMLDivElement>(null);
  
  // Load from sessionStorage
  useEffect(() => {
    const stored = sessionStorage.getItem(storageKey);
    if (stored && tabs?.length) {
      const { value, expiry } = JSON.parse(stored);
      if (Date.now() < expiry && tabs.some((t) => t.key === value)) {
        setActiveTabKey(value);
      }
    }
  }, [storageKey, tabs]);
  
  useLayoutEffect(() => {
    if (scrollAnchorRef.current) {
      scrollAnchorRef.current.focus({ preventScroll: true });
    }
  }, [activeTabKey]);
  
  // Store to sessionStorage on change
  useEffect(() => {
    sessionStorage.setItem(
      storageKey,
      JSON.stringify({ value: activeTabKey, expiry: Date.now() + STORAGE_EXPIRY })
    );
  }, [activeTabKey, storageKey]);
  
  const activeTab = tabs?.find((tab) => tab.key === activeTabKey);
  
  return (
    <div>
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
                          >
                            <span className="path1"></span>
                            <span className="path2"></span>
                          </i>
                          <div className="fs-2 fw-bold">
                            {stat.value}
                            {stat.suffix || ""}
                          </div>
                        </div>
                        <div className="fw-semibold fs-6 text-gray-500">{stat.label}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
            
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
      
      <div className="mb-20">
        <div
          ref={scrollAnchorRef}
          tabIndex={-1}
          aria-hidden="true"
        >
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
    </div>
  );
};
