import { axiosInstance } from "@/features/auth/lib/axiosInstance";
import handleAxiosError from "@/features/auth/lib/handleAxiosError";
import {
  ChangeEmailPayload,
  UpdatePasswordPayload,
  UserData
} from "@/features/users/lib/types/userTypes";

export const getCurrentUserService = async () => {
  try {
    const response = await axiosInstance.get('user/me/');
    return response.data;
  } catch (error) {
    handleAxiosError(error);
    throw error;
  }
};

export const getAllUsersService = async () => {
  try {
    const response = await axiosInstance.get('users/');
    return response.data;
  } catch (error: unknown) {
    handleAxiosError(error);
    throw error;
  }
};

// Get a specific user
export const getUserService = async (id: string) => {
  try {
    const response = await axiosInstance.get(`users/${id}/`);
    return response.data;
  } catch (error: unknown) {
    handleAxiosError(error);
    throw error;
  }
};

// Get all courses for a specific user
export const getUserCoursesServices = async (id: string) => {
  try {
    const response = await axiosInstance.get(`users/${id}/courses/`);
    return response.data;
  } catch (error: unknown) {
    handleAxiosError(error);
    throw error;
  }
};

// Get all groups for a specific user
export const getUserGroupsService = async (id: string) => {
  try {
    const response = await axiosInstance.get(`users/${id}/groups/`);
    return response.data;
  } catch (error) {
    handleAxiosError(error);
    throw error;
  }
};

// Create a user
export const createUserService = async (payload: UserData) => {
  try {
    const response = await axiosInstance.post('users/', payload);
    return response.data;
  } catch (error: unknown) {
    handleAxiosError(error);
    throw error;
  }
};

// Upload CSV
export const uploadCSVService = async (payload: FormData) => {
  try {
    const response = await axiosInstance.post('users/upload-csv/', payload);
    return response.data;
  } catch (error: unknown) {
    handleAxiosError(error);
    throw error;
  }
};

// Update a user
export const updateUserService = async (id: string, payload: Partial<UserData>) => {
  try {
    const response = await axiosInstance.patch(`users/${id}/`, payload);
    return response.data;
  } catch (error: unknown) {
    handleAxiosError(error);
    throw error;
  }
};

// Delete a user
export const deleteUserService = async (id: string) => {
  try {
    const response = await axiosInstance.delete(`users/${id}/`);
    return response.data;
  } catch (error: unknown) {
    handleAxiosError(error);
    throw error;
  }
};
// Send forgot password email
export const sendResetPasswordEmailService = async (payload: { email: string }) => {
  try {
    return await axiosInstance.post('/users/reset-password/', payload);
  } catch (error: unknown) {
    handleAxiosError(error);
    throw error;
  }
};

// Change a user's email
export const changeEmailService = async (id: string, payload: ChangeEmailPayload) => {
  try {
    return await axiosInstance.post(`users/${id}/change-email/`, payload);
  } catch (error: unknown) {
    handleAxiosError(error);
    throw error;
  }
};

// Change a user's password
export const changePasswordService = async (password: string, token: string) => {
  try {
    return await axiosInstance.post(`users/change-password/${token}/`, password);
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
