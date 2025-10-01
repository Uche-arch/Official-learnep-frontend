export function formatDateTime(dateTimeStr: string) {
  const dateObj = new Date(dateTimeStr);
  
  // Format date like "May 26, 2025"
  // const fullDate = dateObj.toLocaleDateString(undefined, {
  //     month: "short",
  //     day: "2-digit",
  //     year: "numeric",
  // });
  
  // Format date like "05/23/2025"
  const date = dateObj.toLocaleDateString(undefined, {
    month: "2-digit",
    day: "2-digit",
    year: "numeric",
  });
  
  // Format time like "4:29 PM"
  const time = dateObj.toLocaleTimeString(undefined, {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
  
  // Get timezone offset (e.g., GMT+01:00)
  const offsetMinutes = -dateObj.getTimezoneOffset();
  const sign = offsetMinutes >= 0 ? "+" : "-";
  const hours = Math.floor(Math.abs(offsetMinutes) / 60);
  const minutes = Math.abs(offsetMinutes % 60);
  const gmt = `GMT${sign}${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
  
  return { date, time, gmt };
}
