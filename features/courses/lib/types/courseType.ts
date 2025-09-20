import { Dayjs } from "dayjs";

export interface Item {
  id: string;
  text: string
}

export type TimeSetting =
  | { type: "limit"; days: number }
  | { type: "frame"; startDate: Dayjs; endDate: Dayjs };

export type RawTimeSetting =
  | { type: "limit"; days: number }
  | { type: "frame"; startDate: string; endDate: string };

export type IntroVideoSetting =
  | { type: "youtube"; value: string }
  | { type: "upload"; value: File | null };

export type RawIntroVideoSetting =
  | { type: "youtube"; value: string }
  | { type: "upload"; value: null };

export interface CourseSettings {
  introVideo: IntroVideoSetting;
  showInCatalog: boolean;
  enrollmentRequest: boolean;
  time: TimeSetting;
  learningPath: string;
  certificateType: string;
}

export interface RawCourseSettings {
  introVideo: RawIntroVideoSetting;
  showInCatalog: boolean;
  enrollmentRequest: boolean;
  time: RawTimeSetting;
  learningPath: string;
  certificateType: string;
}

export interface CourseData {
  title: string;
  description: string;
  image: File | string | null;
  status: string;
  category: string;
  groups: string[];
  code: string;
  price: number;
  requirements: Item[];
  outcomes: Item[];
}

export interface Course extends CourseData {
  id: `${string}-${string}-${string}-${string}-${string}`;
  slug: string;
  groupTitles: string[];
  settings: RawCourseSettings;
  createdAt: string;
  updatedAt: string;
}

export interface CourseApiResponse {
  url: string;
  id: `${string}-${string}-${string}-${string}-${string}`;
  title: string;
  description: string;
  status: string;
  groups: string[];
  group_titles: string[];
  category: string;
  image: File | string | null;
  code: string;
  slug: string;
  price: number;
  requirements: Item[];
  outcomes: Item[];
  created_at: string;
  updated_at: string;
  settings: RawCourseSettings;
}