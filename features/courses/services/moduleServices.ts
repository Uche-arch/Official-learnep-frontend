import { axiosInstance } from "@/features/auth/lib/axiosInstance";
import handleAxiosError from "@/features/auth/lib/handleAxiosError";
import { ModulePayload } from "@/features/courses/lib/types/moduleType";

export const getCourseModulesService = async (id: string) => {
  try {
    const response = await axiosInstance.get(`/courses/${id}/load-modules/`);
    return response.data;
  } catch (error: unknown) {
    handleAxiosError(error);
    throw error;
  }
};

export const saveCourseModulesService = async (id: string, payload: ModulePayload[]) => {
  try {
    const response = await axiosInstance.post(`/courses/${id}/save-modules/`, payload);
    return response.data;
  } catch (error: unknown) {
    handleAxiosError(error);
    throw error;
  }
};