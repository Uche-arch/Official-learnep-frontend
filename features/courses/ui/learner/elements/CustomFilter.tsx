"use client";

import React, { useState } from "react";

export default function CustomFilter() {
  const [sortOption, setSortOption] = useState('Date');
  const [viewOption, setViewOption] = useState('All');
  
  // Handle Changing of Sort Option
  const handleSortChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSortOption(e.target.value);
  };
  
  // Handle changle of View Option
  const handleViewChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setViewOption(e.target.value);
  };
  
  // Handle Sort Form Reset
  const handleReset = () => {
    setSortOption('Date');
    setViewOption('All');
  };
  
  const handleApply = () => {
    // You can add your logic here to apply the filters
    console.log('Sort by:', sortOption);
    console.log('View:', viewOption);
  };
  
  return (
    <div
      className="card shadow-sm position-absolute end-0 mt-2"
      style={{
        zIndex: 1050,
        minWidth: "250px",
      }}
    >
      <div className="px-6 py-6 bg-white border-bottom">
        <h5 className="fs-3 m-0">Filter</h5>
      </div>
      
      <div className="card-body p-4">
        <div className="mb-4">
          <label htmlFor="sort-by" className="form-label fw-bold">Sort by:</label>
          <select
            className="form-select rounded-1"
            id="sort-by"
            value={sortOption}
            onChange={handleSortChange}
          >
            <option value="Name">Name</option>
            <option value="Date">Date</option>
            <option value="Price">Price</option>
          </select>
        </div>
        
        <div className="mt-6">
          <label className="form-label fw-bold">View</label>
          <div className="d-flex align-items-center justify-content-between">
            <div className="form-check">
              <input
                className="form-check-input"
                type="checkbox"
                id="view-all"
                value="All"
                checked={viewOption === 'All'}
                onChange={handleViewChange}
              />
              <label className="form-check-label" htmlFor="view-all">All</label>
            </div>
            <div className="form-check">
              <input
                className="form-check-input"
                type="checkbox"
                id="view-not-enrolled"
                value="Not Enrolled"
                checked={viewOption === 'Not Enrolled'}
                onChange={handleViewChange}
              />
              <label className="form-check-label" htmlFor="view-not-enrolled">Not Enrolled</label>
            </div>
          </div>
        </div>
        
        <div className="d-flex gap-4 justify-content-end mt-12">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleReset}
          >
            Reset
          </button>
          <button
            type="button"
            className="btn btn-success"
            onClick={handleApply}
          >
            Apply
          </button>
        </div>
      </div>
    </div>
  );
};
