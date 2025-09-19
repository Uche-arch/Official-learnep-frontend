import { axiosInstance } from "@/features/auth/lib/axiosInstance";
import handleAxiosError from "@/features/auth/lib/handleAxiosError";

// Get all permissions
export const getAllPermissionsService = async () => {
  try {
    const response = await axiosInstance.get('permissions/');
    return response.data;
  } catch (error: unknown) {
    handleAxiosError(error);
    throw error;
  }
};