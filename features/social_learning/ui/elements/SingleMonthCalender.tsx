"use client";

import React, { useState, useMemo } from "react";
import dayjs from "dayjs";
import { OverlayTrigger, Tooltip } from "react-bootstrap";
import isoWeek from "dayjs/plugin/isoWeek";

dayjs.extend(isoWeek);

const EVENT_COLORS = [
  "red",
  "blue",
  "green",
  "orange",
  "purple",
  "deeppink",
  "teal",
  "darkgoldenrod",
];

const getRandomColor = () =>
  EVENT_COLORS[Math.floor(Math.random() * EVENT_COLORS.length)];

export interface CalendarEvent {
  date: string | Date;
  title: string;
  description?: string;
}

interface CalendarProps {
  events?: CalendarEvent[];
}

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const toKey = (d: string | Date) => dayjs(d).format("YYYY-MM-DD");

export function SingleMonthCalendar({ events = [] }: CalendarProps) {
  const today = dayjs();
  const [year, setYear] = useState(today.year());
  const [month, setMonth] = useState(today.month());
  
  const eventMap = useMemo(() => {
    const map: Record<string, CalendarEvent[]> = {};
    events.forEach((ev) => {
      const key = toKey(ev.date);
      (map[key] = map[key] || []).push(ev);
    });
    return map;
  }, [events]);
  
  const eventColorMap = useMemo(() => {
    const map = new Map<string, string>();
    events.forEach((ev) => {
      const key = `${toKey(ev.date)}-${ev.title}`;
      map.set(key, getRandomColor());
    });
    return map;
  }, [events]);
  
  const daysInMonth = dayjs().year(year).month(month).daysInMonth();
  const firstDayOffset =
    (dayjs().year(year).month(month).date(1).isoWeekday() + 6) % 7;
  
  const changeMonth = (delta: number) => {
    const next = dayjs().year(year).month(month).add(delta, "month");
    setYear(next.year());
    setMonth(next.month());
  };
  
  const renderDayCell = (day: number) => {
    const dateKey = dayjs().year(year).month(month).date(day);
    const key = dateKey.format("YYYY-MM-DD");
    const isToday = dateKey.isSame(today, "day");
    const eventsForDay = eventMap[key] || [];
    
    // Background color for each day (light/dark aware)
    const cellBg = isToday
      ? "var(--bs-warning-bg-subtle)" // highlighted day
      : "var(--bs-tertiary-bg)"; // subtle background for regular days
    
    const cellClasses = [
      "position-relative",
      "d-flex",
      "justify-content-center",
      "align-items-center",
      "custom-calender",
      "user-select-none",
      "rounded-1",
    ];
    
    if (isToday) cellClasses.push("fw-bold", "text-warning");
    
    const content = (
      <div
        className={cellClasses.join(" ")}
        style={{
          height: 46,
          cursor: eventsForDay.length ? "pointer" : "default",
          backgroundColor: cellBg,
          color: "var(--bs-body-color)",
          transition: "background-color 0.3s ease, color 0.3s ease",
        }}
      >
        {String(day).padStart(2, "0")}
        {eventsForDay.map((ev, i) => {
          const eventKey = `${key}-${ev.title}`;
          const color = eventColorMap.get(eventKey) || "gray";
          return (
            <div
              key={i}
              className="blinking-dot position-absolute rounded-circle"
              style={{
                width: 8,
                height: 8,
                backgroundColor: color,
                top: 4,
                right: 4 + i * 10,
              }}
            />
          );
        })}
      </div>
    );
    
    if (!eventsForDay.length) return content;
    
    const tooltip = (
      <Tooltip
        id={`tooltip-${key}`}
        className="text-start"
        style={{
          backgroundColor: "var(--bs-body-bg)",
          color: "var(--bs-body-color)",
          border: "1px solid var(--bs-border-color)",
        }}
      >
        <strong>{dateKey.format("ddd DD MMM")}</strong>
        <hr className="my-1" />
        {eventsForDay.map((ev, i) => (
          <div key={i} className="mb-1">
            <div>{ev.title}</div>
            {ev.description && (
              <small className="text-muted">{ev.description}</small>
            )}
          </div>
        ))}
      </Tooltip>
    );
    
    return (
      <OverlayTrigger key={key} placement="top" overlay={tooltip}>
        {content}
      </OverlayTrigger>
    );
  };
  
  const dayCells: React.ReactNode[] = [];
  for (let i = 0; i < firstDayOffset; i++) {
    dayCells.push(<div key={`blank-${i}`} style={{ height: 46 }} />);
  }
  for (let d = 1; d <= daysInMonth; d++) {
    dayCells.push(<React.Fragment key={d}>{renderDayCell(d)}</React.Fragment>);
  }
  
  return (
    <div
      className="card px-5 py-7 w-100 mb-5 mb-xl-8"
      style={{
        "--bs-tertiary-bg": "color-mix(in srgb, var(--bs-body-bg) 98%, black)", // darker in dark mode
        backgroundColor: "var(--bs-body-bg)",
        color: "var(--bs-body-color)",
        transition: "background-color 0.3s ease, color 0.3s ease",
      } as React.CSSProperties}
    >
      <div className="d-flex justify-content-between align-items-center mb-2">
        <button
          className="btn btn-link text-warning fs-2 fw-bold p-0"
          onClick={() => changeMonth(-1)}
        >
          &#x2190;
        </button>
        <h5 className="mb-0 fs-3 text-nowrap">
          {dayjs().year(year).month(month).format("MMMM - YYYY")}
        </h5>
        <button
          className="btn btn-link text-warning fs-2 fw-bold p-0"
          onClick={() => changeMonth(1)}
        >
          &#x2192;
        </button>
      </div>
      
      <div
        className="d-grid"
        style={{
          gridTemplateColumns: "repeat(7, 1fr)",
          rowGap: "0.75rem",
          columnGap: "0.20rem",
        }}
      >
        {WEEKDAYS.map((w) => (
          <div
            key={w}
            className="text-center fs-5 text-muted py-3"
            style={{ color: "var(--bs-secondary-color)" }}
          >
            {w}
          </div>
        ))}
        {dayCells}
      </div>
    </div>
  );
}
