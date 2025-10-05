import { axiosInstance } from "@/features/auth/lib/axiosInstance";
import { ModulePayload } from "@/features/courses/modules/lib/types/moduleType";
import handleAxiosError from "@/features/auth/lib/handleAxiosError";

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