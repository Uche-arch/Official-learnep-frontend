import dayjs from "dayjs";

export function defaultAssignmentData() {
  return {
    title: "",
    groups: [],
    duration: 0,
    dueDate: dayjs(),
  };
}