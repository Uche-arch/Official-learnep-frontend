import dayjs from "dayjs";
import { Assignment, AssignmentData } from "@/features/assignments/lib/types/assignmentTypes";

export function hydrateAssignment(assignment: Assignment): AssignmentData {
  return {
    title: assignment.title,
    groups: assignment.groups,
    duration: assignment.duration,
    dueDate: dayjs(assignment.dueDate),
  };
}