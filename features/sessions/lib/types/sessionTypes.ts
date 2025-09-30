import { Dayjs } from "dayjs";

export interface SessionFormProps {
  initialState?: SessionData;
}

interface SessionBase {
  title: string;
  type: string;
  description: string;
  instructor: string;
  duration: string | number;
  capacity: number;
  color: string;
}

export interface SessionData extends SessionBase {
  id?: string;
  groups: string[];
  dateTime: Dayjs;
  location?: string;
  linkedTo?: string;
  multiSessionName?: string;
}

export interface Session extends SessionBase {
  id: string;
  instructorName: string;
  slug: string;
  groups: string[];
  groupTitles: string[];
  dateTime: string;
  location?: string;
  linkedTo?: string;
  multiSessionName?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SessionPayload extends SessionBase {
  groups: string[];
  dateTime: string;
  location?: string;
  linkedTo?: string;
  multiSessionName?: string;
}

export enum SessionType {
  OnlineSession = "onlineSession",
  InPersonSession = "inPersonSession",
  OnlineSessionExt = "onlineSessionExt",
}

export interface InPersonSessionData extends SessionBase {
  groups: string[];
  location: string;
  dateTime: Dayjs;
  linkedTo?: string;
  multiSessionName?: string;
}

export interface OnlineSession extends SessionBase {
  id: string;
  groups: string[];
  dateTime: Dayjs;
  type: SessionType.OnlineSession;
  linkedTo?: string;
  multiSessionName?: string;
}

export interface InPersonSession extends SessionBase {
  id: string;
  groups: string[];
  dateTime: Dayjs;
  type: SessionType.InPersonSession;
  location: string;
  linkedTo?: string;
  multiSessionName?: string;
}

export interface OnlineSessionExt extends SessionBase {
  id: string;
  groups: string[];
  dateTime: Dayjs;
  type: SessionType.OnlineSessionExt;
  linkedTo?: string;
  multiSessionName?: string;
}

export interface SessionApiResponse extends SessionBase {
  url: string;
  id: string;
  slug: string;
  instructor_name: string;
  groups: string[];
  group_titles: string[];
  date_time: string;
  location?: string;
  linked_to?: string;
  multi_session_name?: string;
  created_at: string;
  updated_at: string;
}

// Define the shape of your context object returned from onMutate
export interface MutationContext {
  previousSessions?: Session[];
}