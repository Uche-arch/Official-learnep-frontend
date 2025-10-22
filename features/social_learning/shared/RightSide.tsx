"use client";

import { CalendarEvent, SingleMonthCalendar } from "@/features/social_learning/ui/elements/SingleMonthCalender";

const sampleEvents: CalendarEvent[] = [
  { date: new Date(), title: "Today’s Deadline", description: "Submit expense report" },
  { date: "2025-03-03", title: "Team Stand‑up" },
  { date: "2025-03-14", title: "Pi Day", description: "Bring pies to office" },
];

const courseProgress = [
  { name: "Laravel", group: "PHP", progress: 65, color: "success", iconColor: "bg-danger", initial: "L" },
  { name: "Vue 3", group: "JavaScript", progress: 87, color: "warning", iconColor: "bg-success", initial: "V" },
  { name: "Bootstrap 5", group: "CSS", progress: 44, color: "primary", iconColor: "bg-info", initial: "B" },
  { name: "Angular 16", group: "JavaScript", progress: 70, color: "info", iconColor: "bg-primary", initial: "A" },
  { name: "Spring", group: "Java", progress: 56, color: "danger", iconColor: "bg-warning", initial: "S" },
  { name: "TypeScript", group: "JavaScript", progress: 82, color: "success", iconColor: "bg-dark", initial: "T" },
];

export default function RightSide() {
  return (
    <>
      <div className="d-lg-flex flex-column flex-lg-row-auto w-lg-325px">
        <SingleMonthCalendar events={sampleEvents} />
        
        <div className="mb-10">
          <div className="card h-xl-100">
            {/* Card Header */}
            <div className="card-header px-6 py-4">
              <h3 className="card-title align-items-start flex-column">
                <span className="card-label fw-bold text-gray-900">Course Progress</span>
                <span className="text-muted mt-1 fw-semibold fs-7">Avg. 72% completed lessons</span>
              </h3>
              <div className="card-toolbar">
                <a className="btn btn-sm btn-light">All Courses</a>
              </div>
            </div>
            
            {/* Card Body */}
            <div className="card-body p-5">
              {courseProgress.map((course, index) => (
                <div key={index}>
                  <div className="d-flex flex-stack">
                    <div className="col d-flex flex-row align-items-center">
                      <div className="symbol symbol-40px me-4">
                        <div className={`symbol-label fs-2 fw-semibold ${course.iconColor} text-inverse-${course.iconColor.split('-')[1]}`}>
                          {course.initial}
                        </div>
                      </div>
                      <div className="flex-grow-1">
                        <span className="text-gray-800 d-block fs-6 fw-bold">{course.name}</span>
                        <span className="text-gray-500 fw-semibold d-block fs-7">{course.group}</span>
                      </div>
                    </div>
                    
                    <div className="d-flex align-items-center w-100 mw-125px h-30px">
                      <div className={`progress h-6px w-100 me-2 bg-light-${course.color}`}>
                        <div className={`progress-bar bg-${course.color}`} role="progressbar" style={{ width: `${course.progress}%` }}></div>
                      </div>
                      <span className="text-gray-500 fw-semibold">{course.progress}%</span>
                    </div>
                  </div>
                  {index !== courseProgress.length - 1 && <div className="separator separator-dashed my-4"></div>}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
