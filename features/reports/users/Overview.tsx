"use client";

import { Cell, Pie, PieChart } from "recharts";
import { RenderPieLabel } from "@/features/reports/ui/elements/RenderPieLabel";
import MonthlyBarChart from "@/features/reports/ui/elements/MonthlyBarChart";

const data = [
  { name: "In Progress", value: 9.4, color: "#1B84FF" },
  { name: "Not Passed", value: 15.6, color: "#EF305E" },
  { name: "Not Started", value: 12.5, color: "#FBBC05" },
  { name: "Completed", value: 62.5, color: "#17C653" },
];

const activities = [
  { name: "assignments", label: "Assignments", value: 73, total: 76 },
  { name: "quizzes", label: "Quizzes", value: 120, total: 214 },
  { name: "sessions", label: "Sessions", value: 27, total: 38 },
  { name: "surveys", label: "Surveys", value: 27, total: 58 },
];

export default function Overview() {
  return (
    <div className="col-12">
      {/* First Row */}
      <div className="row d-flex align-items-stretch">
        {/* Left Column */}
        <div className="col-md-6 mb-6 d-flex">
          <div className="card rounded-1 flex-grow-1">
            {/* Card Header */}
            <div className="card-header pt-4 pb-4">
              <h3 className="card-title align-items-start flex-column">
                <span className="card-label fs-3">Achievements</span>
              </h3>
            </div>
            
            {/* Card Body */}
            <div className="card-body p-8">
              <div className="col-12">
                <div className="row">
                  {[
                    { value: 30, label: "Active Users" },
                    { value: 1, label: "Never Logged In"},
                    { value: 10, label: "Groups" },
                    { value: 4, label: "Courses" },
                  ].map(({ value, label }) => (
                    <div key={label} className="col-md-6 mb-6 rounded-1">
                      <div
                        className="achievement rounded-1 d-flex flex-column align-items-center justify-content-center pt-12 pb-8"
                        style={{ minHeight: "260px"}}
                      >
                        <div
                          className="icon-circle"
                          style={{ width: "50px", height: "50px"}}
                        ></div>
                        <div className="fw-bolder mt-2" style={{ fontSize: "3.5rem"}}>{value}</div>
                        <div className="col-5 fs-2 text-gray-700 text-wrap text-center">{label}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
        
        {/* Right Column */}
        <div className="col-md-6 mb-6 d-flex">
          <div className="card rounded-1 flex-grow-1">
            {/* Card Header */}
            <div className="card-header pt-4 pb-4">
              <h3 className="card-title align-items-start flex-column">
                <span className="card-label fs-3">Courses</span>
              </h3>
            </div>
            
            {/* Card Body */}
            <div className="card-body p-8">
              <div className="col-12">
                <div className="row">
                  <div className="d-flex flex-column align-items-center justify-content-center">
                    <PieChart width={400} height={400}>
                      <Pie
                        data={data}
                        cx="50%"
                        cy="50%"
                        innerRadius={80}
                        outerRadius={160}
                        fill="#8884d8"
                        dataKey="value"
                        stroke="none"
                        startAngle={180}
                        endAngle={-180}
                        label={RenderPieLabel as unknown as boolean}
                        labelLine={false}
                      >
                        {data.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                    </PieChart>
                  </div>
                  
                  {/* Legend */}
                  <div
                    className="mt-4"
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(2, auto)",
                      gap: "1.5rem 12rem",
                      justifyContent: "center",
                      textAlign: "center",
                    }}
                  >
                    {data.map((entry, index) => (
                      <div key={index} className="d-flex align-items-center mb-4 gap-2">
                        <span
                          style={{
                            display: "inline-block",
                            width: "24px",
                            height: "24px",
                            borderRadius: "50%",
                            backgroundColor: entry.color,
                          }}
                        ></span>
                        <span style={{ fontSize: "14px", fontWeight: "400", color: "#444" }}>
                          {entry.name}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Second Row */}
      <div className="row d-flex align-items-stretch">
        {/* First Column */}
        <div className="col-md-6 mb-6 d-flex">
          <div className="card rounded-1 flex-grow-1">
            {/* Card Header */}
            <div className="card-header pt-4 pb-4">
              <h3 className="card-title align-items-start flex-column">
                <span className="card-label fs-3">Learning Activities</span>
              </h3>
            </div>
            
            <div className="card-body">
              <div className="col-12">
                <div className="row">
                  {activities.map((entry, index) => (
                    <div key={entry.name} className={`col-12 ${index === 0 ? "mt-0" : "mt-6"} learning-activity`}>
                      <div className="d-flex align-items-center justify-content-between">
                        {/* Left */}
                        <div className="d-flex flex-row align-items-center justify-content-between gap-3">
                          <div className="learning-activity-icon rounded-1"></div>
                          <div className="fs-2">{entry.label}</div>
                        </div>
                        
                        {/* Right */}
                        <div className="d-flex flex-row align-items-center justify-content-between gap-3">
                          <div className="text-gray-700" style={{ fontSize: "1.35rem" }}>
                            <span className="fw-bold text-black" style={{ fontSize: "1.85rem" }}>{entry.value}</span>
                            &nbsp;/&nbsp;
                            <span>{entry.total}</span>
                          </div>
                          
                          {/* Calculate Percentage and Badge */}
                          {(() => {
                            const percentage = entry.total > 0 ? Math.round((entry.value / entry.total) * 100) : 0;
                            let badgeClass = "badge-light-danger";
                            
                            if (percentage >= 90) badgeClass = "badge-light-success";
                            else if (percentage >= 70) badgeClass = "badge-light-primary";
                            else if (percentage >= 50) badgeClass = "badge-light-warning";
                            
                            return (
                              <div className={`fs-7 badge ${badgeClass} px-3 py-2`}>
                                {percentage}%
                              </div>
                            );
                          })()}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
        
        {/* Second Column */}
        <MonthlyBarChart title="engagement" />
      </div>
    </div>
  );
}
