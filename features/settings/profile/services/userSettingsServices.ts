import { axiosInstance } from "@/features/auth/lib/axiosInstance";
import handleAxiosError from "@/features/auth/lib/handleAxiosError";
import { ChangeEmailPayload, UpdatePasswordPayload } from "@/features/users/lib/types/userTypes";

// Change a user's email
export const changeEmailService = async (id: string, payload: ChangeEmailPayload) => {
  try {
    return await axiosInstance.post(`users/${id}/change-email/`, payload);
  } catch (error: unknown) {
    handleAxiosError(error);
    throw error;
  }
};

// Update a user's password
export const updatePasswordService = async (id: string, payload: UpdatePasswordPayload) => {
  try {
    return await axiosInstance.post(`users/${id}/update-password/`, payload);
  } catch (error: unknown) {
    handleAxiosError(error);
    throw error;
  }
};
