"use client";

import { useEffect, useRef, useState } from "react";
import { VIDEO_TYPE_OPTIONS } from "@/features/courses/ui/pages/content/video/VideoConfigs";

export default function VideoContent() {
  const [showVideoDropdown, setVideoShowDropdown] = useState(false);
  const [selectedVideo, setSelectedVideo] = useState(null);
  
  const dropdownRef = useRef<HTMLDivElement | null>(null);
  
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setVideoShowDropdown(false);
      }
    };
    
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setVideoShowDropdown(false);
      }
    };
    
    if (showVideoDropdown) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("keydown", handleEscape);
    }
    
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [showVideoDropdown]);
  
  const handleVideoSelect = (type: string) => {
    if (type === "embed") {
      setSelectedVideo(selectedVideo);
      console.log("Embed Video selected");
    } else if (type === "upload") {
      console.log("Upload File selected");
    } else if (type === "record") {
      console.log("Record Video selected");
    } else if (type === "screen") {
      console.log("Record Screen selected");
    }
  };
  
  return (
    <div className="px-10 py-6 h-100">
      {/* Add Video Content */}
      <div className="position-relative d-inline-block">
        <button
          className="btn btn-success d-flex align-items-center mb-2"
          style={{borderRadius: "0.45rem", padding: "10px 16px"}}
          onClick={() => setVideoShowDropdown(!showVideoDropdown)}
        >
                    <span className="svg-icon svg-icon-primary svg-icon-2x me-4">
                        <svg height="24px" viewBox="0 0 24 24" version="1.1">
                            <defs/>
                            <g stroke="none" stroke-width="1" fill="none" fill-rule="evenodd">
                                <rect fill="#ffffff" x="4" y="11" width="16" height="2" rx="1"/>
                                <rect fill="#ffffff" opacity="1"
                                      transform="translate(12.000000, 12.000000) rotate(-270.000000) translate(-12.000000, -12.000000) "
                                      x="4"
                                      y="11" width="16" height="2" rx="1"/>
                            </g>
                        </svg>
                    </span>
          Add Video
          <span className="svg-icon svg-icon-primary svg-icon-2x ms-2">
                        <svg height="24px" viewBox="0 0 24 24" version="1.1">
                            <defs/>
                            <g stroke="none" stroke-width="1" fill="none" fill-rule="evenodd">
                                <polygon points="0 0 24 0 24 24 0 24"/>
                                <path
                                  d="M6.70710678,15.7071068 C6.31658249,16.0976311 5.68341751,16.0976311 5.29289322,15.7071068 C4.90236893,15.3165825 4.90236893,14.6834175 5.29289322,14.2928932 L11.2928932,8.29289322 C11.6714722,7.91431428 12.2810586,7.90106866 12.6757246,8.26284586 L18.6757246,13.7628459 C19.0828436,14.1360383 19.1103465,14.7686056 18.7371541,15.1757246 C18.3639617,15.5828436 17.7313944,15.6103465 17.3242754,15.2371541 L12.0300757,10.3841378 L6.70710678,15.7071068 Z"
                                  fill="#ffffff" fill-rule="nonzero"
                                  transform="translate(12.000003, 11.999999) rotate(-180.000000) translate(-12.000003, -11.999999) "/>
                            </g>
                        </svg>
                    </span>
        </button>
        
        {showVideoDropdown && (
          <div
            ref={dropdownRef}
            className="position-absolute start-0 bg-light border p-4 ps-5 pe-5 rounded-0 z-index-3"
            style={{
              boxShadow: "2px 2px 4px 0 rgba(0, 0, 0, 0.2), 2px 2px 2px 0 rgba(0, 0, 0, 0.2)",
              width: "350px"
            }}
          >
            <div className="row">
              {VIDEO_TYPE_OPTIONS.map((option, i) => (
                <div key={i} className={`col-6 ${i >= VIDEO_TYPE_OPTIONS.length - 2 ? "mb-0" : "mb-4"}`}>
                  <div className="course-modal-option btn btn-sm w-100 rounded-1 p-2 pt-0 pb-0">
                    <div
                      className="d-flex flex-row align-content-center"
                      onClick={() => handleVideoSelect(option.type)}
                      style={{textAlign: "left", color: "#2c2c2c", height: "50px"}}
                    >
                      <span className="d-flex align-items-center justify-content-center h-100">{option.icon}</span>
                      <span className="ms-3 d-flex align-items-center justify-content-center h-100">{option.label}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
      
      {/* Video Placeholder */}
      <div className="d-flex flex-column justify-content-center align-items-center text-center text-muted h-50">
        {selectedVideo ? (
          <video controls src={selectedVideo} />
        ) : (
          <>
            <h4 className="fs-2">No video yet!</h4>
            <p className="fs-5">Kindly add videos from the list to create your course.</p>
          </>
        )}
      </div>
    </div>
  );
};
