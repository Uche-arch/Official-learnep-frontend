"use client";

import React, {JSX} from "react";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
  onPageChange: (page: number) => void;
  onItemsPerPageChange: (items: number) => void;
}

export default function Pagination({
  currentPage,
  totalPages,
  totalItems,
  itemsPerPage,
  onPageChange,
  onItemsPerPageChange
}: PaginationProps): JSX.Element {
  return (
    <div className="d-flex justify-content-between align-items-center">
      {/* Page Controls */}
      <div className="d-flex align-items-center">
        <button
          className="btn btn-sm theme-pagination-secondary-button mx-1"
          onClick={() => onPageChange(1)}
          disabled={currentPage === 1}
        >
          «
        </button>
        <button
          className="btn btn-sm theme-pagination-secondary-button mx-1"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
        >
          ‹
        </button>
        
        <button className="btn btn-sm theme-pagination-primary-button mx-1">{currentPage}</button>
        
        <button
          className="btn btn-sm theme-pagination-secondary-button mx-1"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
        >
          ›
        </button>
        <button
          className="btn btn-sm theme-pagination-secondary-button mx-1"
          onClick={() => onPageChange(totalPages)}
          disabled={currentPage === totalPages}
        >
          »
        </button>
      </div>
      
      {/* Items Per Page Dropdown */}
      <div className="mt-2">
        <div className="d-flex justify-content-between align-items-center ms-3">
          <div className="border-0 me-1">
            <select
              className="form-select form-select-sm border-0 theme-pagination-secondary-button"
              value={itemsPerPage}
              onChange={(e) => onItemsPerPageChange(parseInt(e.target.value, 10))}
            >
              <option value="6">6</option>
              <option value="12">12</option>
              <option value="18">18</option>
              <option value="24">24</option>
            </select>
          </div>
          <span className="flex-grow-1 ms-2">
            Showing {((currentPage - 1) * itemsPerPage) + 1} - {Math.min(currentPage * itemsPerPage, totalItems)} of {totalItems}
          </span>
        </div>
      </div>
    </div>
  );
};
