"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useTheme } from "@/features/theme/hooks/useTheme";
import { ThemeMode } from "@/features/theme/context/ThemeContext";

const OPEN_DELAY = 150; // ms
const CLOSE_DELAY = 200; // ms

export default function ThemeSwitchIcon() {
  const { theme, resolvedTheme, changeTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const openTimer = useRef<number | null>(null);
  const closeTimer = useRef<number | null>(null);
  
  const modes: ThemeMode[] = ["light", "dark", "system"];
  
  const clearOpenTimer = () => {
    if (openTimer.current != null) {
      window.clearTimeout(openTimer.current);
      openTimer.current = null;
    }
  };
  const clearCloseTimer = () => {
    if (closeTimer.current != null) {
      window.clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  };
  
  const handleEnter = useCallback(() => {
    clearCloseTimer();
    if (open) return;
    openTimer.current = window.setTimeout(() => {
      setOpen(true);
      openTimer.current = null;
    }, OPEN_DELAY);
  }, [open]);
  
  const handleLeave = useCallback(() => {
    clearOpenTimer();
    closeTimer.current = window.setTimeout(() => {
      setOpen(false);
      closeTimer.current = null;
    }, CLOSE_DELAY);
  }, []);
  
  // Click outside to close + cleanup timers
  useEffect(() => {
    function handleDocClick(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleDocClick);
    return () => {
      document.removeEventListener("mousedown", handleDocClick);
      clearOpenTimer();
      clearCloseTimer();
    };
  }, []);
  
  return (
    <div
      ref={containerRef}
      className="position-relative d-flex align-items-center ms-1"
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
      aria-haspopup="menu"
      aria-expanded={open}
      // ensure parent does not block pointer events (if you have global CSS overriding this)
      style={{ pointerEvents: "auto" }}
    >
      {/* Trigger button */}
      <button
        type="button"
        className="btn btn-icon btn-color-white bg-hover-white bg-hover-opacity-10 w-35px h-35px h-md-40px w-md-40px"
        aria-label="Theme"
      >
        {resolvedTheme === "dark" ? (
          <i className="ki-duotone ki-moon fs-2">
            <span className="path1" />
            <span className="path2" />
          </i>
        ) : (
          <i className="ki-duotone ki-night-day fs-2">
            <span className="path1" />
            <span className="path2" />
            <span className="path3" />
            <span className="path4" />
            <span className="path5" />
            <span className="path6" />
            <span className="path7" />
            <span className="path8" />
            <span className="path9" />
            <span className="path10" />
          </i>
        )}
      </button>
      
      {/* Animated dropdown */}
      <AnimatePresence>
        {open && (
          <motion.div
            key="theme-dropdown"
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            style={{
              position: "absolute",
              top: "calc(100% + 6px)",
              right: 0,
              zIndex: 99999,
              pointerEvents: "auto",
            }}
            className="theme-dropdown rounded shadow bg-body fw-semibold fs-base w-100px"
          >
            {modes.map((mode) => (
              <button
                key={mode}
                className={`theme-option ${theme === mode ? "active" : ""}`}
                onClick={() => {
                  changeTheme(mode);
                  setOpen(false);
                }}
                aria-pressed={theme === mode}
              >
                <span className="text-capitalize">{mode}</span>
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
