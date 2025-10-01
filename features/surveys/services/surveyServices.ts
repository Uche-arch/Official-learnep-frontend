import { axiosInstance } from "@/features/auth/lib/axiosInstance";
import handleAxiosError from "@/features/auth/lib/handleAxiosError";
import {
  RawSurveySettings,
  SurveyContentPayload,
  SurveyPayload
} from "@/features/surveys/lib/types/surveyTypes";

// Get all surveys
export const getAllSurveysService = async () => {
  try {
    const response = await axiosInstance.get('surveys/');
    return response.data;
  } catch (error: unknown) {
    handleAxiosError(error);
    throw error;
  }
};

// Get a specific survey
export const getSurveyService = async (id: string) => {
  try {
    const response = await axiosInstance.get(`surveys/${id}/`);
    return response.data;
  } catch (error: unknown) {
    handleAxiosError(error);
    throw error;
  }
};

// Create a survey
export const createSurveyService = async (payload: SurveyPayload) => {
  try {
    const response = await axiosInstance.post('surveys/', payload);
    return response.data;
  } catch (error: unknown) {
    handleAxiosError(error);
    throw error;
  }
};

// Update a survey
export const updateSurveyService = async (id: string, payload: Partial<SurveyPayload>) => {
  try {
    const response = await axiosInstance.patch(`surveys/${id}/`, payload);
    return response.data;
  } catch (error: unknown) {
    handleAxiosError(error);
    throw error;
  }
};

// Update survey content
export const updateSurveyContentService = async (id: string, payload: SurveyContentPayload) => {
  try {
    const response = await axiosInstance.patch(`surveys/${id}/update-content`, payload);
    return response.data;
  } catch (error: unknown) {
    handleAxiosError(error);
    throw error;
  }
};

// Update in-survey settings
export const updateInSurveySettingsService = async (id: string, payload: RawSurveySettings) => {
  try {
    const response = await axiosInstance.patch(`surveys/${id}/update-settings`, payload);
    return response.data;
  } catch (error: unknown) {
    handleAxiosError(error);
    throw error;
  }
};

// Delete a survey
export const deleteSurveyService = async (id: string) => {
  try {
    const response = await axiosInstance.delete(`surveys/${id}/`);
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