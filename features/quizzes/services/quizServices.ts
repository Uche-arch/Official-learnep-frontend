import handleAxiosError from "@/features/auth/lib/handleAxiosError";
import { axiosInstance } from "@/features/auth/lib/axiosInstance";
import { QuizContentPayload, QuizPayload, RawQuizSettings } from "@/features/quizzes/lib/types/quizTypes";

// Get all quizzes
export const getAllQuizzesService = async () => {
  try {
    const response = await axiosInstance.get('quizzes/');
    return response.data;
  } catch (error: unknown) {
    handleAxiosError(error);
    throw error;
  }
};

// Get a specific quiz
export const getQuizService = async (id: string) => {
  try {
    const response = await axiosInstance.get(`quizzes/${id}/`);
    return response.data;
  } catch (error: unknown) {
    handleAxiosError(error);
    throw error;
  }
};

// Create a quiz
export const createQuizService = async (payload: QuizPayload) => {
  try {
    const response = await axiosInstance.post('quizzes/', payload);
    return response.data;
  } catch (error: unknown) {
    handleAxiosError(error);
    throw error;
  }
};

// Update a quiz
export const updateQuizService = async (id: string, payload: Partial<QuizPayload>) => {
  try {
    const response = await axiosInstance.patch(`quizzes/${id}/`, payload);
    return response.data;
  } catch (error: unknown) {
    handleAxiosError(error);
    throw error;
  }
};

// Update quiz content
export const updateQuizContentService = async (id: string, payload: QuizContentPayload) => {
  try {
    const response = await axiosInstance.patch(`quizzes/${id}/update-content/`, payload);
    return response.data;
  } catch (error: unknown) {
    handleAxiosError(error);
    throw error;
  }
};

// Update in-quiz settings
export const updateInQuizSettingsService = async (id: string, payload: RawQuizSettings) => {
  try {
    const response = await axiosInstance.patch(`quizzes/${id}/update-settings`, payload);
    return response.data;
  } catch (error: unknown) {
    handleAxiosError(error);
    throw error;
  }
};

// Delete a quiz
export const deleteQuizService = async (id: string) => {
  try {
    const response = await axiosInstance.delete(`quizzes/${id}/`);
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