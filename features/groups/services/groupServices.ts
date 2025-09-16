import { axiosInstance } from "@/features/auth/lib/axiosInstance";
import handleAxiosError from "@/features/auth/lib/handleAxiosError";

// Get all groups
export const getAllGroupsService = async () => {
  try {
    const response = await axiosInstance.get('groups/');
    return response.data;
  } catch (error: unknown) {
    handleAxiosError(error);
    throw error;
  }
};

// Get a specific group
export const getGroupService = async (id: string)=> {
  try {
    const response = await axiosInstance.get(`groups/${id}/`);
    return response.data;
  } catch (error: unknown) {
    handleAxiosError(error);
    throw error;
  }
};

// Get a group by slug
export const getGroupBySlugService = async (slug: string) => {
  try {
    const response = await axiosInstance.get(`groups/${slug}/`);
    return response.data;
  } catch (error: unknown) {
    handleAxiosError(error);
    throw error;
  }
};

// Create a group
export const createGroupService = async (payload: FormData) => {
  try {
    const response = await axiosInstance.post('groups/', payload);
    return response.data;
  } catch (error: unknown) {
    handleAxiosError(error);
    throw error;
  }
};

// Update a group
export const updateGroupService = async (id: string, payload: Partial<FormData>) => {
  try {
    const response = await axiosInstance.patch(`groups/${id}/`, payload);
    return response.data;
  } catch (error: unknown) {
    handleAxiosError(error);
    throw error;
  }
};

// Delete a group
export const deleteGroupService = async (id: string) => {
  try {
    const response = await axiosInstance.delete(`groups/${id}/`);
    return response.data;
  } catch (error: unknown) {
    handleAxiosError(error);
    throw error;
  }
};