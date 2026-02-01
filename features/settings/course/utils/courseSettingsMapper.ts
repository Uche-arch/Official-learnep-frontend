import {
  CourseSetting,
  CourseSettingsApiResponse,
  RawCourseSetting
} from "@/features/settings/course/types/courseSettingsTypes";

// Map API to Frontend
export const mapApiToFrontend = (data: CourseSettingsApiResponse[]): CourseSetting[] =>
  data.map((item) => ({
    id: item.id,
    key: item.key,
    isChecked: item.is_checked,
    createdAt: item.created_at,
    updatedAt: item.updated_at,
  }));

// Map Frontend to API
export const mapFrontendToApi = (settings: CourseSetting[]): RawCourseSetting[] =>
  settings.map(({ key, isChecked }) => ({
    key,
    is_checked: isChecked,
  }));
