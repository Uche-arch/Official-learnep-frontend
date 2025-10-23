"use client";

const timelineEvents = [
  { time: "10 minutes ago", iconColor: "text-warning", content: "Outlines keep you honest. And keep structure", isBold: false },
  { time: "48 seconds ago", iconColor: "text-success", content: "AEOL meeting", isBold: true },
  { time: "2 hours ago", iconColor: "text-danger", content: <>Make deposit <a href="#" className="text-primary">USD 700</a>. to ESL</>, isBold: true },
  { time: "3 minutes ago", iconColor: "text-primary", content: "Indulging in poorly driving and keep structure keep great", isBold: false },
  { time: "12 minutes ago", iconColor: "text-danger", content: <>New order placed <a href="#" className="text-primary">#XF-2356</a>.</>, isBold: true },
  { time: "10 hours ago", iconColor: "text-success", content: "Finance KPI Mobile app launch preparation meeting", isBold: false },
];

export default function Timeline() {
  return (
    <div className="col-xl-12 mb-xl-10">
      <div className="card h-100 mb-5 mb-xxl-8">
        <div className="card-header align-items-center mt-4">
          <h3 className="card-title align-items-start flex-column">
            <span className="fw-bold mb-2 text-gray-900">Timeline</span>
            <span className="text-muted fw-semibold fs-7">890,344 events</span>
          </h3>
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
  );
}
