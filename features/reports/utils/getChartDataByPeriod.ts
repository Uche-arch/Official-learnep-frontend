// Function to get chart data
export function getChartDataByPeriod(period: string) {
  switch (period) {
    case "Today":
      return [
        { name: "Logins", data: [82] },
        { name: "Course Completions", data: [70] },
      ];
    case "Yesterday":
      return [
        { name: "Logins", data: [67] },
        { name: "Course Completions", data: [60] },
      ];
    case "Week":
      return [
        { name: "Logins", data: [62, 79, 87, 115] },
        { name: "Course Completions", data: [51, 65, 73, 95] },
      ];
    case "Period":
      return [
        { name: "Logins", data: [67, 88, 116, 78, 93, 82] },
        { name: "Course Completions", data: [58, 70, 102, 60, 85, 70] },
      ];
    case "Month":
    default:
      return [
        { name: "Logins", data: [47, 67, 88, 116, 78, 62, 79, 87, 115, 93, 67, 82] },
        { name: "Course Completions", data: [42, 58, 70, 102, 60, 51, 65, 73, 95, 85, 60, 70] },
      ];
  }
}
