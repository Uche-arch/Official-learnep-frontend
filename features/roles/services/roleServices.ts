import { axiosInstance } from "@/features/auth/lib/axiosInstance";
import handleAxiosError from "@/features/auth/lib/handleAxiosError";
import { RoleData } from "@/features/roles/lib/types/roleTypes";

// Get all roles
export const getAllRolesService = async () => {
  try {
    const response = await axiosInstance.get('roles/');
    return response.data;
  } catch (error: unknown) {
    handleAxiosError(error);
    throw error;
  }
};

// Get a specific role
export const getRoleService = async (id: string)=> {
  try {
    const response = await axiosInstance.get(`roles/${id}/`);
    return response.data;
  } catch (error: unknown) {
    handleAxiosError(error);
    throw error;
  }
};

// Create a role
export const createRoleService = async (payload: RoleData) => {
  try {
    const response = await axiosInstance.post('roles/', payload);
    return response.data;
  } catch (error: unknown) {
    handleAxiosError(error);
    throw error;
  }
};

// Update a role
export const updateRoleService = async (id: string, payload: Partial<RoleData>) => {
  try {
    const response = await axiosInstance.patch(`roles/${id}/`, payload);
    return response.data;
  } catch (error: unknown) {
    handleAxiosError(error);
    throw error;
  }
};

// Delete a role
export const deleteRoleService = async (id: string) => {
  try {
    const response = await axiosInstance.delete(`roles/${id}/`);
    return response.data;
  } catch (error: unknown) {
    handleAxiosError(error);
    throw error;
  }
};