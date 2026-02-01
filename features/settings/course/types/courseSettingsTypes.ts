export interface RawCourseSetting {
  key: string;
  is_checked: boolean;
}

export interface CourseSetting {
  id: string;
  key: string;
  isChecked: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CourseSettingsApiResponse {
  url: string;
  id: string;
  key: string;
  is_checked: boolean;
  created_at: string;
  updated_at: string;
}
