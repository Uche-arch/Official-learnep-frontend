import { axiosInstance } from "@/features/auth/lib/axiosInstance";
import handleAxiosError from "@/features/auth/lib/handleAxiosError";
import { RawCourseSetting } from "@/features/settings/course/types/courseSettingsTypes";

// Get course settings
export const getCourseSettingsService = async () => {
  try {
    const response = await axiosInstance.get(`course-settings/`);
    return response.data;
  } catch (error: unknown) {
    handleAxiosError(error);
    throw error;
  }
};

// Update course settings
export const updateCourseSettingsService = async (payload: Partial<RawCourseSetting[]>) => {
  try {
    const response = await axiosInstance.put(`course-settings/update/`, payload);
    return response.data;
  } catch (error: unknown) {
    handleAxiosError(error);
    throw error;
  }
};
