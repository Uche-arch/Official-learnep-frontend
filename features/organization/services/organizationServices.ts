import { axiosInstance } from "@/features/auth/lib/axiosInstance";
import {
  CreateOrganizationPayload,
  Organization,
  UpdateOrganizationPayload,
  VerifyEmailPayload,
} from "@/features/organization/lib/types/organizationTypes";
import handleAxiosError from "@/features/auth/lib/handleAxiosError";

// Verify user email on registration while creating an organization
export const verifyUserEmailService = async (payload: VerifyEmailPayload) => {
  try {
    return await axiosInstance.post("email-verification/", payload);
  } catch (error: unknown) {
    handleAxiosError(error);
    throw error;
  }
};

// Get current organization
export const getCurrentOrganizationService = async () => {
  try {
    const response = await axiosInstance.get('organization/current/');
    return response.data;
  } catch (error: unknown) {
    handleAxiosError(error);
    throw error;
  }
};

// Get all organizations
export const getAllOrganizationsService = async () => {
  try {
    const response = await axiosInstance.get<Organization[]>('organizations/');
    return response.data;
  } catch (error: unknown) {
    handleAxiosError(error);
    throw error;
  }
};

// Get a specific organization by ID
export const getOrganizationService = async (id: string) => {
  try {
    const response = await axiosInstance.get<Organization>(`organizations/${id}/`);
    return response.data;
  } catch (error: unknown) {
    handleAxiosError(error);
    throw error;
  }
};

// Create an organization
export const createOrganizationService = async (payload: CreateOrganizationPayload) => {
  try {
    const response = await axiosInstance.post('organizations/', payload);
    return response.data;
  } catch (error: unknown) {
    handleAxiosError(error);
    throw error;
  }
};

// Update a specific organization by ID
export const updateOrganizationService = async (id: string, payload: UpdateOrganizationPayload) => {
  try {
    const response = await axiosInstance.put<Organization>(`organizations/${id}/`, payload);
    return response.data;
  } catch (error: unknown) {
    handleAxiosError(error);
    throw error;
  }
};

// Delete an organization
export const deleteOrganizationService = async (id: string) => {
  try {
    const response = await axiosInstance.delete(`organizations/${id}/`);
    return response.data;
  } catch (error: unknown) {
    handleAxiosError(error);
    throw error;
  }
};
