import dayjs from "dayjs";

export function defaultSurveyData() {
  return {
    title: "",
    groups: [],
    startDate: dayjs(),
    endDate: dayjs(),
  };
}