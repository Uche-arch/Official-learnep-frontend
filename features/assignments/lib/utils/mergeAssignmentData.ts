import dayjs from "dayjs";
import { Assignment, AssignmentData } from "@/features/assignments/lib/types/assignmentTypes";

export function mergeAssignmentData(
  base: Assignment,
  updates: Partial<AssignmentData>
): AssignmentData {
  return {
    title: updates.title ?? base.title,
    groups: updates.groups ?? base.groups,
    duration: updates.duration ?? base.duration,
    dueDate: updates.dueDate ?? dayjs(base.dueDate),
  };
}