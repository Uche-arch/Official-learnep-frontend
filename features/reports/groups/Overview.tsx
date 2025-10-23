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

export default function Overview() {
  return (
    <div className="col-12">
      {/* First Row */}
      <div className="row d-flex align-items-stretch">
        
        {/* First Column */}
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
        
        {/* Second Column */}
        <MonthlyBarChart title="Engagement" />
      </div>
    </div>
  );
}
