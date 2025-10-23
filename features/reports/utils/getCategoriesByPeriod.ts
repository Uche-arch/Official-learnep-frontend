import dayjs from "dayjs";
import { formatDayLabel } from "@/features/reports/utils/formatDayLabel";

/**
 * Generates x-axis categories based on the selected period.
 */
export function getCategoriesByPeriod(period: string): string[] {
  const today = dayjs();
  const yesterday = today.subtract(1, "day");
  
  switch (period) {
    case "Today":
      return [formatDayLabel(today)];
    
    case "Yesterday":
      return [formatDayLabel(yesterday)];
    
    case "Week":
      // Optional: dynamically generate current week's days
      return Array.from({ length: 7 }, (_, i) =>
        formatDayLabel(today.startOf("week").add(i, "day"))
      );
    
    case "Period":
      // Example: 6 custom segments
      return ["P1", "P2", "P3", "P4", "P5", "P6"];
    
    case "Month":
    default:
      return [
        "Jan", "Feb", "Mar", "Apr", "May", "Jun",
        "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
      ];
  }
}
