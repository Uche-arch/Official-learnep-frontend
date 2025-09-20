import { axiosInstance } from "@/features/auth/lib/axiosInstance";
import handleAxiosError from "@/features/auth/lib/handleAxiosError";
import { RawCourseSettings } from "@/features/courses/lib/types/courseType";

// Get all courses and can optionally filter some fields out
export const getAllCoursesService = async () => {
  try {
    const response = await axiosInstance.get('courses/');
    return response.data;
  } catch (error: unknown) {
    handleAxiosError(error);
    throw error;
  }
};

// Get a specific course and can optionally filter some fields out
export const getCourseService = async (id: string) => {
  try {
    const response = await axiosInstance.get(`courses/${id}/`);
    return response.data;
  } catch (error: unknown) {
    handleAxiosError(error);
    throw error;
  }
};

// Create a course
export const createCourseService = async (payload: FormData) => {
  try {
    const response = await axiosInstance.post('courses/', payload);
    return response.data;
  } catch (error: unknown) {
    handleAxiosError(error);
    throw error;
  }
};

// Update a course
export const updateCourseService = async (id: string, payload: Partial<FormData>) => {
  try {
    const response = await axiosInstance.patch(`courses/${id}/`, payload);
    return response.data;
  } catch (error: unknown) {
    handleAxiosError(error);
    throw error;
  }
};

// Update in-course settings
export const updateInCourseSettingsService = async (id: string, payload: RawCourseSettings) => {
  try {
    const response = await axiosInstance.patch(`courses/${id}/update-settings/`, payload);
    return response.data;
  } catch (error: unknown) {
    handleAxiosError(error);
    throw error;
  }
};

// Delete a course
export const deleteCourseService = async (id: string) => {
  try {
    const response = await axiosInstance.delete(`courses/${id}/`);
    return response.data;
  } catch (error: unknown) {
    handleAxiosError(error);
    throw error;
  }
};

// Upload a file
export const fileUploadService = async (payload: FormData) => {
  try {
    const response = await axiosInstance.post('uploads/', payload);
    return response.data;
  } catch (error: unknown) {
    handleAxiosError(error);
    throw error;
  }
};