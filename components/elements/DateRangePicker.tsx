"use client";

import {useEffect, useRef, useState} from "react";

export default function DateRangePicker() {
  const [selectedRange, setSelectedRange] = useState<string>("19 Mar 2025 - 19 Mar 2025");
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  
  // Handle select
  const handleSelect = (range: string): void => {
    setSelectedRange(range);
    setIsOpen(false);
  };
  
  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    } else {
      document.removeEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);
  
  return (
    <div className="position-relative pt-2" ref={dropdownRef}>
      <button
        className="btn btn-sm btn-light d-flex align-items-center px-4"
        onClick={() => setIsOpen(!isOpen)}
      >
        <div className="text-gray-600 fw-bold">{selectedRange}</div>
        <i
          className="ki-duotone ki-calendar-8 lh-0 fs-2 ms-2 me-0"
          style={{ color: "#17C653", cursor: "pointer" }}
          onClick={() => setIsOpen(!isOpen)}
        >
          <span className="path1"></span>
          <span className="path2"></span>
          <span className="path3"></span>
          <span className="path4"></span>
          <span className="path5"></span>
          <span className="path6"></span>
        </i>
      </button>
      
      {isOpen && (
        <div className="dropdown-menu show position-absolute" style={{ top: "100%", right: 0, width: "70%" }}>
          <button className="dropdown-item" onClick={() => handleSelect("Today")}>
            Today
          </button>
          <button className="dropdown-item" onClick={() => handleSelect("Yesterday")}>
            Yesterday
          </button>
          <button className="dropdown-item" onClick={() => handleSelect("Last 7 Days")}>
            Last 7 Days
          </button>
          <button className="dropdown-item" onClick={() => handleSelect("Last 30 Days")}>
            Last 30 Days
          </button>
          <button className="dropdown-item" onClick={() => handleSelect("This Month")}>
            This Month
          </button>
          <button className="dropdown-item" onClick={() => handleSelect("Last Month")}>
            Last Month
          </button>
          <button className="dropdown-item" onClick={() => handleSelect("Custom Range")}>
            Custom Range
          </button>
        </div>
      )}
    </div>
  )
}