import { Dayjs } from "dayjs";

interface AssignmentBase {
  title: string;
  groups: string[];
  duration: number | string;
}

export interface ReplyMethodSetting {
  text: boolean;
  uploadFile: boolean;
  recordVideo: boolean;
  recordAudio: boolean;
  recordScreen: boolean;
}

export interface RawReplyMethodSetting {
  text: boolean;
  upload_file: boolean;
  record_video: boolean;
  record_audio: boolean;
  record_screen: boolean;
}

export interface RawAssignmentSettings {
  complete_unit: string;
  due_date: string;
  duration: number | string;
  reply_method: RawReplyMethodSetting;
}

export interface AssignmentSettings {
  completeUnit: string;
  dueDate: Dayjs;
  duration: number | string;
  replyMethod: ReplyMethodSetting;
}

export interface AssignmentPayload extends AssignmentBase {
  dueDate: string;
}

export interface AssignmentQuestionPayload {
  question: string;
}

export interface AssignmentData extends AssignmentBase {
  dueDate: Dayjs;
}

export interface Assignment extends AssignmentBase {
  id: string;
  slug: string;
  groupTitles: string[];
  dueDate: string;
  question: AssignmentQuestionPayload;
  settings: AssignmentSettings,
  createdAt: string;
  updatedAt: string;
}

export interface AssignmentApiResponse extends AssignmentBase {
  url: string;
  id: string;
  slug: string;
  group_titles: string[];
  question: AssignmentQuestionPayload;
  settings: RawAssignmentSettings,
  due_date: string;
  created_at: string;
  updated_at: string;
}

// Define the shape of your context object returned from onMutate
export interface MutationContext {
  previousAssignments?: Assignment[];
}