import dayjs from "dayjs";

// Function to get the label like "Jul 14"
export function formatDayLabel(date: dayjs.Dayjs): string {
  return date.format("MMM D");
}
