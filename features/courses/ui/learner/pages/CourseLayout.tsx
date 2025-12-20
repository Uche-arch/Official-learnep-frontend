"use client";

import clsx from "clsx";
import React, { JSX, useEffect, useLayoutEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

type Tab = {
  key: string;
  label: string;
  component: React.ReactNode;
};

type CourseLayoutProps = {
  title: string;
  description: string;
  groups?: string[];
  width?: string;
  tabs?: Tab[];
  storageKey: string;
  image?: string;
  profileImage?: string;
  instructor?: string;
};

const STORAGE_EXPIRY = 30 * 60 * 1000; // 30 minutes in ms

export default function CourseLayout({
  title,
  description,
  groups,
  width,
  tabs,
  storageKey,
  image,
  profileImage,
  instructor,
}: CourseLayoutProps): JSX.Element {
  const [activeTabKey, setActiveTabKey] = useState<string>();
  const [isClient, setIsClient] = useState(false);
  const scrollAnchorRef = useRef<HTMLDivElement>(null);
  
  // Ensure we only access sessionStorage after hydration
  useEffect(() => {
    setIsClient(true);
  }, []);
  
  // Load from sessionStorage after client hydration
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
        // Ignore corrupted storage data
      }
    }
    
    // fallback to first tab
    setActiveTabKey(tabs[0]?.key);
  }, [isClient, storageKey, tabs]);
  
  // Focus anchor for accessibility and smooth animation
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
      JSON.stringify({
        value: activeTabKey,
        expiry: Date.now() + STORAGE_EXPIRY,
      })
    );
  }, [activeTabKey, storageKey]);
  
  // Prevent SSR hydration mismatch
  if (!isClient || !activeTabKey) return <></>;
  
  const activeTab = tabs?.find((tab) => tab.key === activeTabKey);
  const logoWidth = width ?? "280";
  
  return (
    <>
      <div className="card mb-8 mb-xxl-8">
        <div className="card-header pt-6 px-6 pb-0">
          <div className="d-flex flex-row flex-grow-1 flex-wrap flex-sm-nowrap h-100">
            <div className="me-7">
              {/* Course Logo */}
              <div style={{ width: `${logoWidth}px` }}>
                <div
                  className="rounded position-relative"
                  style={{
                    backgroundImage: `url(${image})`,
                    backgroundSize: "cover",
                    backgroundPosition: "center",
                    backgroundRepeat: "no-repeat",
                    width: "100%",
                    height: "150px",
                  }}
                >
                  <div className="position-absolute translate-middle bottom-0 start-100 mb-6 bg-success rounded-circle border border-4 border-body h-20px w-20px"></div>
                </div>
              </div>
            </div>
            
            <div className="d-flex flex-column w-100">
              {/* Title and Intro Video Button */}
              <div className="d-flex flex-row gap-8 justify-content-between align-items-start flex-wrap w-100 mb-2">
                <div className="d-flex flex-column">
                  <div className="d-flex align-items-center mb-2">
                    <span
                      className="text-gray-900 fw-bold me-1"
                      style={{ fontSize: "1.8rem", lineHeight: "1" }}
                    >
                      {title}
                    </span>
                  </div>
                  
                  {groups ? (
                    <div className="col-10 d-flex flex-wrap text-muted fs-5 pe-2">
                      in {groups.join(", ")}&nbsp;
                      {groups.length === 1 ? "Group" : "Groups"}
                    </div>
                  ) : (
                    <div className="col-10 d-flex flex-wrap text-muted fs-5 pe-2">
                      <span>0/5 | 60 hours</span>
                    </div>
                  )}
                </div>
                
                {/* Intro Video */}
                <div>
                  <button
                    type="button"
                    className="rounded-1 fs-5 px-3 py-4 text-start"
                    style={{
                      width: "160px",
                      backgroundColor: "#d0fade",
                      border: "1px dashed #17C653",
                      color: "#000000",
                    }}
                  >
                    Intro Video
                  </button>
                </div>
              </div>
              
              <div className="col-10 d-flex gap-6 flex-row align-items-stretch mt-2">
                {/* Profile Image */}
                <div style={{ minWidth: `90px` }}>
                  <div
                    className="rounded"
                    style={{
                      backgroundImage: `url(${profileImage})`,
                      backgroundSize: "cover",
                      backgroundPosition: "center",
                      backgroundRepeat: "no-repeat",
                      width: "100%",
                      height: "85px",
                    }}
                  ></div>
                </div>
                
                <div className="d-flex flex-column align-items-start justify-content-start">
                  <span
                    className="align-self-start fw-bold text-gray-800"
                    style={{ fontSize: "1.5rem", lineHeight: "1" }}
                  >
                    By {instructor}
                  </span>
                  
                  <span className="text-muted fs-5 mt-3">{description}</span>
                </div>
              </div>
            </div>
          </div>
          
          {/* Nav Tabs */}
          <ul className="nav nav-tabs-custom fw-bold">
            {tabs?.map((tab) => (
              <li key={tab.key} className="nav-item mt-4">
                <button
                  type="button"
                  className={clsx(
                    "nav-link py-3",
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
      
      {/* Tab Content */}
      <div className="mb-20">
        <div ref={scrollAnchorRef} tabIndex={-1} aria-hidden="true">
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
    </>
  );
}
