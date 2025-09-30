import {JSX} from "react";

const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const dates = [
  ["", "", "", "1", "2", "3", "4"],
  ["5", "6", "7", "8", "9", "10", "11"],
  ["12", "13", "14", "15", "16", "17", "18"],
  ["19", "20", "21", "22", "23", "24", "25"],
  ["26", "27", "28", "29", "30", "31", ""],
];

const events: Record<string, JSX.Element[]> = {
  "1": [<div key={1} className="event event-green">All Day Event</div>],
  "2": [<div key={2} className="event event-purple">Company Trip</div>],
  "3": [<div key={3} className="event event-blue">ICT Expo 2021 - Product Release</div>],
  "7": [<div key={7} className="event event-blue">Conference</div>],
  "8": [
    <div key={8}>
      <div className="event event-light">10:30a Meeting</div>,
      <div className="event event-light small">+4 more</div>,
    </div>
  ],
  "9": [
    <div key={9}>
      <div className="event event-light">12p Birthday Party</div>,
      <div className="event event-light">6p Dinner</div>,
    </div>
  ],
  "11": [<div key={11} className="event event-blue">Dinner</div>],
  "14": [<div key={14} className="event event-orange">1:30p Reporting</div>],
  "15": [<div key={15} className="event event-light">4p Repeating Event</div>],
  "28": [<div key={28} className="event event-blue">Site visit</div>],
};

export default function CalendarView() {
  return (
    <div className="mb-6 mt-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <div>
          <button className="btn btn-light me-2">&lt;</button>
          <button className="btn btn-light">Today</button>
        </div>
        <h4 className="mb-0">July 2025</h4>
        <div>
          <button className="btn btn-light me-1">Month</button>
          <button className="btn btn-outline-light me-1">Week</button>
          <button className="btn btn-outline-light">Day</button>
        </div>
      </div>
      
      <div className="calendar border rounded">
        <div className="row g-0 border-bottom calendar-header text-center fw-bold bg-light">
          {days.map((day) => (
            <div key={day} className="col calendar-cell p-2">
              {day}
            </div>
          ))}
        </div>
        
        {dates.map((week, i) => (
          <div key={i} className="row g-0 border-bottom calendar-week">
            {week.map((date, j) => (
              <div
                key={j}
                className={`col calendar-cell p-2 align-top border-end`}
                style={{ minHeight: "120px", position: "relative" }}
              >
                <div className="date-label small text-muted">{date}</div>
                <div className="event-wrapper">
                  {events[date] && events[date].map((ev, k) => <div key={k}>{ev}</div>)}
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};
