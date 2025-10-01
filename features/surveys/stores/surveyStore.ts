import { create } from "zustand";
import { Survey, SurveyQuestionType } from "@/features/surveys/lib/types/surveyTypes";
import { saveSurveyDraftToLocalStorage } from "@/features/surveys/lib/utils/draftStorage";

// Define the shape of the state and actions
interface SurveyStore {
  surveys: Map<string, Survey>;
  
  // Actions for the Survey
  addSurvey: (newSurvey: Survey) => void;
  updateSurvey: (surveyId: string, updatedSurvey: Partial<Survey>) => void;
  removeSurvey: (surveyId: string) => void;
  createOrUpdateSurvey: (survey: Survey) => void;
  createOrUpdateSurveys: (surveys: Survey[]) => void;
  getSurveyById: (surveyId: string) => Survey | undefined;
  loadAllSurveys: () => Survey[];
  getPublishedSurveyById: (surveyId: string) => Survey | undefined;
  loadPublishedSurveys: () => Survey[];
  
  updateSurveyInstructions: (surveyId: string, instructions: string) => void;
  addSurveyQuestion: (surveyId: string, newQuestion: SurveyQuestionType) => void;
  addSurveyQuestions: (surveyId: string, questions: SurveyQuestionType[]) => void;
  updateSurveyQuestion: (surveyId: string, updatedQuestion: SurveyQuestionType) => void;
  deleteSurveyQuestion: (surveyId: string, questionId: string) => void;
}

// Create a survey store
export const useSurveyStore = create<SurveyStore>((set, get) => ({
  surveys: new Map<string, Survey>(),
  
  // Adding a new survey
  addSurvey: (newSurvey) =>
    set((state) => {
      const updated = new Map(state.surveys);
      updated.set(newSurvey.id, { ...newSurvey, isPublished: false, });
      return { surveys: updated };
    }),
  
  // Update a survey
  updateSurvey: (surveyId, updatedSurvey) =>
    set((state) => {
      const updated = new Map(state.surveys);
      const existing = updated.get(surveyId);
      if (existing) {
        updated.set(surveyId, { ...existing, ...updatedSurvey, isPublished: true });
      }
      return { surveys: updated };
    }),
  
  // Delete a survey
  removeSurvey: (surveyId) =>
    set((state) => {
      const updated = new Map(state.surveys);
      updated.delete(surveyId);
      return { surveys: updated };
    }),
  
  // Create or update one survey
  createOrUpdateSurvey: (survey) =>
    set((state) => {
      const updated = new Map(state.surveys);
      const existing = updated.get(survey.id) ?? {};
      updated.set(survey.id, { ...existing, ...survey });
      return { surveys: updated };
    }),
  
  // Create or update surveys
  createOrUpdateSurveys: (surveys) =>
    set((state) => {
      const updated = new Map(state.surveys);
      surveys.forEach((survey) => {
        const existing = updated.get(survey.id) ?? {};
        updated.set(survey.id, { ...existing, ...survey });
      });
      return { surveys: updated };
    }),
  
  // Get one survey by ID
  getSurveyById: (surveyId) => {
    return get().surveys.get(surveyId);
  },
  
  // Get all surveys
  loadAllSurveys: () => {
    return Array.from(get().surveys.values());
  },
  
  // Get a single published survey by ID, only if all questions are not draft
  getPublishedSurveyById: (surveyId) => {
    const survey = get().surveys.get(surveyId);
    if (!survey || !survey.isPublished) return undefined;
    
    const allFinalized = survey.content?.questions?.every((s) => !s.isDraft);
    if (!allFinalized) return undefined;
    
    return {
      ...survey,
      content: {
        ...survey.content,
        questions: survey.content.questions.filter((s) => !s.isDraft),
      },
    };
  },
  
  // Load all surveys where no question is a draft
  loadPublishedSurveys: () => {
    return Array.from(get().surveys.values())
      .filter((survey) =>
        survey.isPublished &&
        survey.content?.questions?.every((s) => !s.isDraft)
      )
      .map((survey) => ({
        ...survey,
        content: {
          ...survey.content,
          questions: survey.content.questions.filter((s) => !s.isDraft),
        },
      }));
  },
  
  // Update the instructions of a survey
  updateSurveyInstructions: (surveyId, instructions) =>
    set((state) => {
      const updated = new Map(state.surveys);
      const survey = updated.get(surveyId);
      
      if (survey) {
        const newSurvey = {
          ...survey,
          content: {
            instructions,
            questions: survey.content?.questions ?? [],
          },
        };
        
        updated.set(surveyId, { ...newSurvey, isPublished: false, });
        saveSurveyDraftToLocalStorage(surveyId, newSurvey); // persist draft
      }
      
      return { surveys: updated };
    }),
  
  // Add a question to a survey
  addSurveyQuestion: (surveyId, newQuestion) =>
    set((state) => {
      const updated = new Map(state.surveys);
      const survey = updated.get(surveyId);
      
      if (!survey) {
        console.warn(`Survey not found for ID: ${surveyId}`);
        return state;
      }
      
      const existingQuestions = survey.content?.questions ?? [];
      
      const exists = existingQuestions.some((q) => q.id === newQuestion.id);
      if (exists) {
        console.warn(`Question with ID ${newQuestion.id} already exists in survey ${surveyId}`);
        return state;
      }
      
      const draftQuestion = {
        ...newQuestion,
        isDraft: true,
      };
      
      const updatedSurvey = {
        ...survey,
        isPublished: false,
        updatedAt: new Date().toISOString(),
        content: {
          ...survey.content,
          questions: [...existingQuestions, draftQuestion],
        },
      };
      
      updated.set(surveyId, updatedSurvey);
      saveSurveyDraftToLocalStorage(surveyId, updatedSurvey); // persist draft
      
      return { surveys: updated };
    }),
  
  // Add batch survey questions
  addSurveyQuestions: (surveyId, questions) =>
    set((state) => {
      const updated = new Map(state.surveys);
      const survey = updated.get(surveyId);
      
      if (!survey) {
        console.warn(`Survey not found for ID: ${surveyId}`);
        return state;
      }
      
      const existingQuestions = survey.content?.questions ?? [];
      const existingIds = new Set(existingQuestions.map((q) => q.id));
      
      // Tag and filter only new questions
      const newQuestions = questions
        .filter((q) => !existingIds.has(q.id))
        .map((q) => ({
          ...q,
          isDraft: true,
        }));
      
      if (newQuestions.length === 0) {
        return state; // No changes needed
      }
      
      const updatedSurvey: Survey = {
        ...survey,
        isPublished: false,
        updatedAt: new Date().toISOString(),
        content: {
          ...survey.content,
          questions: [...existingQuestions, ...newQuestions],
        },
      };
      
      updated.set(surveyId, updatedSurvey);
      saveSurveyDraftToLocalStorage(surveyId, updatedSurvey);
      
      return { surveys: updated };
    }),
  
  // Update a survey question
  updateSurveyQuestion: (surveyId, updatedQuestion) =>
    set((state) => {
      const updated = new Map(state.surveys);
      const survey = updated.get(surveyId);
      
      if (!survey) {
        console.warn(`Survey not found for ID: ${surveyId}`);
        return state;
      }
      
      const newQuestions = survey.content.questions.map((q) =>
        q.id === updatedQuestion.id
          ? { ...updatedQuestion, isDraft: true }
          : q
      );
      
      const newSurvey = {
        ...survey,
        isPublished: false,
        updatedAt: new Date().toISOString(),
        content: {
          ...survey.content,
          questions: newQuestions,
        },
      };
      
      updated.set(surveyId, newSurvey);
      saveSurveyDraftToLocalStorage(surveyId, newSurvey); // persist draft
      
      return { surveys: updated };
    }),
  
  // Delete a survey question
  deleteSurveyQuestion: (surveyId, questionId) =>
    set((state) => {
      const updated = new Map(state.surveys);
      const survey = updated.get(surveyId);
      
      if (!survey) return state;
      
      const updatedSurvey = {
        ...survey,
        isPublished: false,
        content: {
          ...survey.content,
          questions: survey.content.questions.filter((q) => q.id !== questionId),
        },
      };
      
      updated.set(surveyId, updatedSurvey);
      saveSurveyDraftToLocalStorage(surveyId, updatedSurvey); // persist draft
      
      return { surveys: updated };
    }),
}));