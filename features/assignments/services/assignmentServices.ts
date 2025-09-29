import { axiosInstance } from "@/features/auth/lib/axiosInstance";
import handleAxiosError from "@/features/auth/lib/handleAxiosError";
import {
  AssignmentPayload,
  AssignmentQuestionPayload,
  RawAssignmentSettings
} from "@/features/assignments/lib/types/assignmentTypes";

// Get all assignments
export const getAllAssignmentsService = async () => {
  try {
    const response = await axiosInstance.get('assignments/');
    return response.data;
  } catch (error: unknown) {
    handleAxiosError(error);
    throw error;
  }
};

// Get a specific assignment
export const getAssignmentService = async (id: string) => {
  try {
    const response = await axiosInstance.get(`assignments/${id}/`);
    return response.data;
  } catch (error: unknown) {
    handleAxiosError(error);
    throw error;
  }
};

// Create an assignment
export const createAssignmentService = async (payload: AssignmentPayload) => {
  try {
    const response = await axiosInstance.post('assignments/', payload);
    return response.data;
  } catch (error: unknown) {
    handleAxiosError(error);
    throw error;
  }
};

// Update an assignment
export const updateAssignmentService = async (id: string, payload: Partial<AssignmentPayload>) => {
  try {
    const response = await axiosInstance.patch(`assignments/${id}/`, payload);
    return response.data;
  } catch (error: unknown) {
    handleAxiosError(error);
    throw error;
  }
};

// Update assignment question
export const updateAssignmentQuestionService = async (id: string, payload: AssignmentQuestionPayload) => {
  try {
    const response = await axiosInstance.patch(`assignments/${id}/update-question`, payload);
    return response.data;
  } catch (error: unknown) {
    handleAxiosError(error);
    throw error;
  }
};

// Update in-course settings
export const updateInAssignmentSettingsService = async (id: string, payload: RawAssignmentSettings) => {
  try {
    const response = await axiosInstance.patch(`assignments/${id}/update-settings`, payload);
    return response.data;
  } catch (error: unknown) {
    handleAxiosError(error);
    throw error;
  }
};

// Delete an assignment
export const deleteAssignmentService = async (id: string) => {
  try {
    const response = await axiosInstance.delete(`assignments/${id}/`);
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