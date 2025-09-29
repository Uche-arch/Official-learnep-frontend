import { AssignmentQuestionPayload } from "@/features/assignments/lib/types/assignmentTypes";

export function extractAssignmentQuestion(input: unknown): string {
  if (typeof input === "string") return input;
  if (typeof input === "object" && input !== null && "question" in input) {
    return (input as AssignmentQuestionPayload).question ?? "";
  }
  return "";
}