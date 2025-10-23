"use client";

import React, { useState, useRef, useEffect } from "react";
import ReactApexChart from "react-apexcharts";
import { ApexOptions } from "apexcharts";
import { getChartDataByPeriod } from "@/features/reports/utils/getChartDataByPeriod";
import { getCategoriesByPeriod } from "@/features/reports/utils/getCategoriesByPeriod";

interface MonthlyBarChartProps {
  title?: string;
}

const periods = ["Today", "Yesterday", "Week", "Month", "Period"];

export default function MonthlyBarChart({ title }: MonthlyBarChartProps) {
  const [selectedPeriod, setSelectedPeriod] = useState("Month");
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  
  const toggleDropdown = () => setIsOpen(!isOpen);
  const closeDropdown = () => setIsOpen(false);
  
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        closeDropdown();
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);
  
  const chartOptions: ApexOptions = {
    chart: {
      type: "bar",
      stacked: false,
      toolbar: { show: false },
    },
    plotOptions: {
      bar: {
        horizontal: false,
        columnWidth: "45%",
        borderRadius: 6,
      },
    },
    colors: ["#1B84FF", "#dbdfe9"],
    states: {
      hover: {
        filter: {
          type: 'none',
        }
      },
      active: {
        filter: {
          type: 'none'
        }
      }
    },
    dataLabels: { enabled: false },
    stroke: {
      show: true,
      width: 1,
      colors: ["transparent"],
    },
    xaxis: {
      categories: getCategoriesByPeriod(selectedPeriod),
      labels: {
        style: {
          colors: "#6c757d",
          fontSize: "12px",
        },
      },
    },
    yaxis: {
      labels: {
        style: {
          colors: "#6c757d",
          fontSize: "12px",
        },
      },
      min: 0,
      max: 140,
      tickAmount: 7,
    },
    tooltip: {
      shared: false,
      custom: function ({ series, seriesIndex, dataPointIndex, w }) {
        const month = w.globals.labels[dataPointIndex];
        const label = w.config.series[seriesIndex].name;
        const value = series[seriesIndex][dataPointIndex];
        const color = w.globals.colors[seriesIndex];
        
        return `
          <div style="border-radius: 1%;">
            <div style="border-bottom: 1px solid #f4f4f4; padding: 4px 8px;">
              <span style="font-size: 0.85rem; color: #202020">${month}</span><br/>
            </div>
            <div style="padding: 5px 8px; display: flex; flex-direction: row; align-items: center">
              <span style="width: 10px; height: 10px; background-color: ${color}; border-radius: 50%; margin-right: 7px;"></span>
              <span style="color: #202020; font-size: 0.85rem;">${label}:</span>&nbsp;&nbsp;
              <strong style="font-size: 0.85rem;">${value}</strong>
            </div>
          </div>
        `;
      },
    },
    legend: {
      position: "bottom",
      fontSize: "14px",
      fontWeight: 600,
      labels: {
        colors: "#434343",
      },
      markers: {
        size: 6,
        shape: "circle",
      },
    },
    grid: {
      strokeDashArray: 4,
    },
  };
  
  const chartSeries = getChartDataByPeriod(selectedPeriod);
  
  return (
    <div className="col-md-6 mb-6 d-flex">
      <div className="card rounded-1 flex-grow-1">
        {/* Card Header */}
        <div className="card-header pt-4 pb-4">
          <div className="d-flex flex-row align-items-center justify-content-between w-100">
            <h3 className="card-title">
              <span className="card-label fs-3 text-capitalize">{title}</span>
            </h3>
            <div className="dropdown" ref={dropdownRef}>
              <button
                className="btn btn-outline-secondary btn-light dropdown-toggle"
                onClick={toggleDropdown}
              >
                {selectedPeriod}
              </button>
              <ul
                className={`dropdown-menu dropdown-menu-end ${isOpen ? "show" : ""}`}
              >
                {periods.map((period) => (
                  <li key={period}>
                    <a
                      href="#"
                      className={`dropdown-item ${selectedPeriod === period ? "active" : ""}`}
                      onClick={(e) => {
                        e.preventDefault();
                        setSelectedPeriod(period);
                        closeDropdown();
                      }}
                    >
                      {period}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
        
        <div className="card-body">
          <div className="col-12">
            <div className="row">
              <div className="d-flex gap-4 mb-4">
                <button
                  type="button"
                  className="btn btn-primary rounded-1"
                  style={{ backgroundColor: "#66a8f3" }}
                >
                  33 Logins
                </button>
                <button
                  type="button"
                  className="btn btn-light rounded-1"
                  style={{ backgroundColor: "#ededed" }}
                >
                  20 Course Completion
                </button>
              </div>
              
              <div style={{ height: "450px" }}>
                <ReactApexChart options={chartOptions} series={chartSeries} type="bar" height="100%" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
