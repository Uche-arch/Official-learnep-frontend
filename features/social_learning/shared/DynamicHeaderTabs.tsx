"use client";

import React, { useState, useEffect } from "react";
import { Nav } from "react-bootstrap";
import { AnimatePresence, motion } from "framer-motion";
import { getStoredTab } from "@/features/social_learning/utils/getStoredTab";
import { setStoredTab } from "@/features/social_learning/utils/setStoredTab";

interface DynamicHeaderTabsProps {
  navItems: string[];
  title: string;
  icon: React.ReactElement;
  tabContent: Record<string, React.ReactElement>;
  defaultTab?: string;
  storageKey?: string; // optional override for sessionStorage key
}

export default function DynamicHeaderTabs({
  navItems,
  title,
  icon,
  tabContent,
  defaultTab,
  storageKey = "activeTab",
}: DynamicHeaderTabsProps) {
  const initialTab = getStoredTab(storageKey) || defaultTab || navItems[0];
  const [activeTab, setActiveTab] = useState(initialTab);
  
  useEffect(() => {
    setStoredTab(storageKey, activeTab);
  }, [activeTab, storageKey]);
  
  return (
    <>
      <div className="card card-flush px-8 py-4">
        <div className="d-flex align-items-baseline mb-3">
          <div className="me-6 text-secondary" style={{ fontSize: "4rem" }}>
            {icon}
          </div>
          <h2 className="fs-1 m-0 fw-bold text-dark">{title}</h2>
        </div>
        
        {/* Navigation */}
        <Nav variant="tabs" className="border-0">
          {navItems.map((item) => (
            <Nav.Item key={item} className="me-8">
              <Nav.Link
                active={activeTab === item}
                onClick={() => setActiveTab(item)}
                className={`px-0 fs-4 text-nowrap border-0 position-relative ${
                  activeTab === item
                    ? "text-success border-bottom border-3 border-success"
                    : "text-dark"
                }`}
                style={{ background: "transparent", border: "transparent" }}
              >
                {item}
              </Nav.Link>
            </Nav.Item>
          ))}
        </Nav>
      </div>
      
      {/* Content with animation */}
      <>
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="w-100"
          >
            {tabContent[activeTab]}
          </motion.div>
        </AnimatePresence>
      </>
    </>
  );
}
