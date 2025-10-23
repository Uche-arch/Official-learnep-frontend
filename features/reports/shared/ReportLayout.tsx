"use client";

import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import clsx from "clsx";
import { motion, AnimatePresence } from "framer-motion";
import groupImage from "@/public/assets/media/images/group-image.jpg";

type Tab = {
  key: string;
  label: string;
  component: React.ReactNode;
};

type ReportLayoutProps = {
  title: string;
  description: string;
  width?: string;
  tabs?: Tab[];
  stats: {
    label: string;
    value: string;
    trend: "up" | "down";
    suffix?: string;
  }[];
  storageKey: string;
  image?: string;
};

const STORAGE_EXPIRY = 30 * 60 * 1000; // 30 minutes in ms

export default function ReportLayout({
  title,
  description,
  width,
  tabs,
  stats,
  storageKey,
  image = groupImage.src,
}: ReportLayoutProps) {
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
  
  const logoWidth = width ? width : "280";
  
  return (
    <div>
      <div className="card mb-5 mb-xxl-8">
        <div className="card-header pt-6 px-6 pb-0">
          <div className="d-flex flex-wrap flex-sm-nowrap">
            <div className="me-7 mb-4">
              <div style={{ width: `${logoWidth}px` }}>
                <div
                  className="rounded position-relative"
                  style={{
                    backgroundImage: `url(${image})`,
                    backgroundSize: "cover",
                    backgroundPosition: "center",
                    backgroundRepeat: "no-repeat",
                    width: "100%",
                    height: "170px",
                  }}
                >
                  <div className="position-absolute translate-middle bottom-0 start-100 mb-6 bg-success rounded-circle border border-4 border-body h-20px w-20px"></div>
                </div>
              </div>
            </div>
            <div className="flex-grow-1">
              <div className="d-flex justify-content-between align-items-start flex-wrap mb-2">
                <div className="d-flex flex-column">
                  <div className="d-flex align-items-center mb-2">
                    <span className="text-gray-900 fs-2 fw-bold me-1">{title}</span>
                  </div>
                  <div className="col-10 d-flex flex-wrap text-muted fs-6 mb-4 pe-2">
                    {description}
                  </div>
                </div>
              </div>
              <div className="d-flex flex-wrap flex-stack">
                <div className="d-flex flex-column flex-grow-1 pe-8">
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
          </div>
          
          <ul className="nav nav-tabs-custom fs-5 fw-bold">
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
      
      <div className="mt-8">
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
}
