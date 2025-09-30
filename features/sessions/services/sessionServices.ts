import { axiosInstance } from "@/features/auth/lib/axiosInstance";
import { SessionPayload } from "@/features/sessions/lib/types/sessionTypes";
import handleAxiosError from "@/features/auth/lib/handleAxiosError";

// Get all sessions
export const getAllSessionsService = async () => {
  try {
    const response = await axiosInstance.get('live-sessions/');
    return response.data;
  } catch (error: unknown) {
    handleAxiosError(error);
    throw error;
  }
};

// Get a specific session
export const getSessionService = async (id: string) => {
  try {
    const response = await axiosInstance.get(`live-sessions/${id}/`);
    return response.data;
  } catch (error: unknown) {
    handleAxiosError(error);
    throw error;
  }
};

// Create a session
export const createSessionService = async (payload: SessionPayload) => {
  try {
    const response = await axiosInstance.post('live-sessions/', payload);
    return response.data;
  } catch (error: unknown) {
    handleAxiosError(error);
    throw error;
  }
};

// Update a session
export const updateSessionService = async (id: string, payload: Partial<SessionPayload>) => {
  try {
    const response = await axiosInstance.patch(`live-sessions/${id}/`, payload);
    return response.data;
  } catch (error: unknown) {
    handleAxiosError(error);
    throw error;
  }
};

// Delete a session
export const deleteSessionService = async (id: string) => {
  try {
    const response = await axiosInstance.delete(`live-sessions/${id}/`);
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