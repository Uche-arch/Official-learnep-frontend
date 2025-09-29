import { AssignmentSettings, RawAssignmentSettings } from "@/features/assignments/lib/types/assignmentTypes";

export function toRawAssignmentSettings(settings: AssignmentSettings): RawAssignmentSettings {
  const {
    completeUnit,
    dueDate,
    duration,
    replyMethod,
  } = settings;
  
  return {
    complete_unit: completeUnit,
    due_date: dueDate.toISOString(),
    duration: typeof duration === "string" ? parseInt(duration, 10) : duration,
    reply_method: {
      text: replyMethod.text,
      upload_file: replyMethod.uploadFile,
      record_video: replyMethod.recordVideo,
      record_audio: replyMethod.recordAudio,
      record_screen: replyMethod.recordScreen,
    },
  };
}