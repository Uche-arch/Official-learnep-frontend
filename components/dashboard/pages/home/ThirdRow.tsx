"use client";

import { Bar, BarChart, CartesianGrid, LabelList, ResponsiveContainer, XAxis, YAxis } from "recharts";
import DateRangePicker from "@/components/elements/DateRangePicker";

interface CourseData {
  name: string;
  hours: number;
}

const data: CourseData[] = [
  { name: "QA Analysis", hours: 54 },
  { name: "Marketing", hours: 42 },
  { name: "Web Dev", hours: 75 },
  { name: "Maths", hours: 110 },
  { name: "Front-end Dev", hours: 23 },
  { name: "Physics", hours: 87 },
  { name: "Philosophy", hours: 50 },
];

const timelineEvents = [
  { time: "10 minutes ago", iconColor: "text-warning", content: "Outlines keep you honest. And keep structure", isBold: false },
  { time: "48 seconds ago", iconColor: "text-success", content: "AEOL meeting", isBold: true },
  { time: "2 hours ago", iconColor: "text-danger", content: <>Make deposit <a href="#" className="text-primary">USD 700</a>. to ESL</>, isBold: true },
  { time: "3 minutes ago", iconColor: "text-primary", content: "Indulging in poorly driving and keep structure keep great", isBold: false },
  { time: "12 minutes ago", iconColor: "text-danger", content: <>New order placed <a href="#" className="text-primary">#XF-2356</a>.</>, isBold: true },
  { time: "10 hours ago", iconColor: "text-success", content: "Finance KPI Mobile app launch preparation meeting", isBold: false },
];

export default function ThirdRow() {
  return (
    <>
      {/* First Row */}
      <div className="col-xl-4 mb-xl-10">
        <div className="card h-100 mb-5 mb-xxl-8">
          <div className="card-header align-items-center mt-4">
            <h3 className="card-title align-items-start flex-column">
              <span className="fw-bold mb-2 text-gray-900">Timeline</span>
              <span className="text-muted fw-semibold fs-7">890,344 events</span>
            </h3>
            <div className="card-toolbar">
              <a className="btn btn-sm btn-light">View Timeline</a>
            </div>
          </div>
          
          <div className="card-body pt-8">
            <div className="timeline-label">
              {timelineEvents.map((event, index) => (
                <div key={index} className="timeline-item">
                  <div className="timeline-badge">
                    <i className={`fa fa-genderless ${event.iconColor} fs-1`}></i>
                  </div>
                  <div className={`timeline-content w-25px pe-6 ${event.isBold ? "fw-bold text-gray-800" : "fw-mormal text-muted"} ps-3`}>
                    {event.content}
                  </div>
                  <div className="fw-bold text-gray-800 fs-6 pb-6">{event.time}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      
      {/* Second Row */}
      <div className="col-xl-8 mb-5 mb-xl-10">
        <div className="card h-xl-100">
          {/* Card Header */}
          <div className="card-header pt-5 pb-7">
            <h3 className="card-title align-items-start flex-column">
              <span className="card-label fw-bold text-gray-800">Learn Activity</span>
              <span className="text-gray-500 mt-1 fw-semibold fs-6">Hours per course</span>
            </h3>
            <DateRangePicker />
          </div>
          
          {/* Card Body */}
          <div className="card-body p-2 mt-3" style={{width: "100%", minHeight: 520, height: "100%"}}>
            <div className="card-toolbar">
              {data && data.length > 0 ? (
                <ResponsiveContainer width="100%" height={520}>
                  <BarChart data={data} margin={{top: 20, right: 30, left: 0, bottom: 5}}>
                    {/* Dotted Grid Lines */}
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    
                    {/* X and Y Axis (Without Borders) */}
                    <XAxis dataKey="name" tick={{fill: "#6C757D"}} axisLine={false} />
                    <YAxis
                      tick={{fill: "#6C757D"}}
                      axisLine={false}
                      tickFormatter={(value) => `${value}h`}
                      tickCount={7}
                      domain={[0, 120]}
                      interval={0}
                    />
                    
                    {/* Bar Chart with Labels */}
                    <Bar dataKey="hours" fill="#17C653" barSize={40}>
                      <LabelList dataKey="hours" position="top" fill="#6C757D" fontSize={12} />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <p>Loading chart...</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}