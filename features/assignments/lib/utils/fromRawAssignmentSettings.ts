import dayjs, { isDayjs } from "dayjs";
import {
  AssignmentSettings,
  RawAssignmentSettings,
  RawReplyMethodSetting
} from "@/features/assignments/lib/types/assignmentTypes";

// Type guard for RawReplyMethodSetting
function isRawReplyMethod(obj: unknown): obj is RawReplyMethodSetting {
  if (typeof obj !== "object" || obj === null) return false;
  const method = obj as Record<string, unknown>;
  
  return (
    typeof method.text === "boolean" &&
    typeof method.upload_file === "boolean" &&
    typeof method.record_video === "boolean" &&
    typeof method.record_audio === "boolean" &&
    typeof method.record_screen === "boolean"
  );
}

// Type guard for RawAssignmentSettings
export function isRawAssignmentSettings(obj: unknown): obj is RawAssignmentSettings {
  if (typeof obj !== "object" || obj === null) return false;
  const maybe = obj as Record<string, unknown>;
  
  return (
    typeof maybe.complete_unit === "string" &&
    typeof maybe.due_date === "string" &&
    (typeof maybe.duration === "string" || typeof maybe.duration === "number") &&
    isRawReplyMethod(maybe.reply_method)
  );
}

// Main conversion function
export const fromRawAssignmentSettings = (
  raw?: unknown
): AssignmentSettings => {
  if (!isRawAssignmentSettings(raw)) {
    return {
      completeUnit: "When instructor accepts the answer",
      dueDate: dayjs(),
      duration: "30",
      replyMethod: {
        text: true,
        uploadFile: true,
        recordVideo: true,
        recordAudio: false,
        recordScreen: false,
      },
    };
  }
  
  return {
    completeUnit: raw.complete_unit,
    dueDate: isDayjs(raw.due_date) ? raw.due_date : dayjs(raw.due_date),
    duration: String(raw.duration),
    replyMethod: {
      text: raw.reply_method.text,
      uploadFile: raw.reply_method.upload_file,
      recordVideo: raw.reply_method.record_video,
      recordAudio: raw.reply_method.record_audio,
      recordScreen: raw.reply_method.record_screen,
    },
  };
};