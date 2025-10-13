import { create } from "zustand";
import { Quiz, QuizQuestionType } from "@/features/quizzes/lib/types/quizTypes";
import { saveQuizDraftToLocalStorage } from "@/features/quizzes/lib/utils/draftStorage";

// Define the shape of the state and actions
interface QuizStore {
  quizzes: Map<string, Quiz>;
  
  // Actions for the Quiz
  addQuiz: (newQuiz: Quiz) => void;
  updateQuiz: (quizId: string, updatedQuiz: Partial<Quiz>) => void;
  removeQuiz: (quizId: string) => void;
  createOrUpdateQuiz: (quiz: Quiz) => void;
  createOrUpdateQuizzes: (quizzes: Quiz[]) => void;
  getQuizById: (quizId: string) => Quiz | undefined;
  loadAllQuizzes: () => Quiz[];
  getPublishedQuizById: (quizId: string) => Quiz | undefined;
  loadPublishedQuizzes: () => Quiz[];
  
  updateQuizInstructions: (quizId: string, instructions: string) => void;
  addQuizQuestion: (quizId: string, newQuestion: QuizQuestionType) => void;
  addQuizQuestions: (quizId: string, questions: QuizQuestionType[]) => void;
  updateQuizQuestion: (quizId: string, updatedQuestion: QuizQuestionType) => void;
  deleteQuizQuestion: (quizId: string, questionId: string) => void;
}

// Create a quiz store
export const useQuizStore = create<QuizStore>((set, get) => ({
  quizzes: new Map<string, Quiz>(),
  
  // Adding a new quiz
  addQuiz: (newQuiz) =>
    set((state) => {
      const updated = new Map(state.quizzes);
      updated.set(newQuiz.id, { ...newQuiz, isPublished: false, });
      return { quizzes: updated };
    }),
  
  // Update a quiz
  updateQuiz: (quizId, updatedQuiz) =>
    set((state) => {
      const updated = new Map(state.quizzes);
      const existing = updated.get(quizId);
      if (existing) {
        updated.set(quizId, { ...existing, ...updatedQuiz, isPublished: true });
      }
      return { quizzes: updated };
    }),
  
  // Delete a quiz
  removeQuiz: (quizId) =>
    set((state) => {
      const updated = new Map(state.quizzes);
      updated.delete(quizId);
      return { quizzes: updated };
    }),
  
  // Create or update one quiz
  createOrUpdateQuiz: (quiz) =>
    set((state) => {
      const updated = new Map(state.quizzes);
      const existing = updated.get(quiz.id) ?? {};
      updated.set(quiz.id, { ...existing, ...quiz });
      return { quizzes: updated };
    }),
  
  // Create or update quizzes
  createOrUpdateQuizzes: (quizzes) =>
    set((state) => {
      const updated = new Map(state.quizzes);
      quizzes.forEach((quiz) => {
        const existing = updated.get(quiz.id) ?? {};
        updated.set(quiz.id, { ...existing, ...quiz });
      });
      return { quizzes: updated };
    }),
  
  // Get one quiz by ID
  getQuizById: (quizId) => {
    return get().quizzes.get(quizId);
  },
  
  // Get all quizzes
  loadAllQuizzes: () => {
    return Array.from(get().quizzes.values());
  },
  
  // Get a single published quiz by ID, only if all questions are not draft
  getPublishedQuizById: (quizId) => {
    const quiz = get().quizzes.get(quizId);
    if (!quiz || !quiz.isPublished) return undefined;
    
    const allFinalized = quiz.content?.questions?.every((q) => !q.isDraft);
    if (!allFinalized) return undefined;
    
    return {
      ...quiz,
      content: {
        ...quiz.content,
        questions: quiz.content.questions.filter((q) => !q.isDraft),
      },
    };
  },
  
  // Load all quizzes where all questions are not draft
  loadPublishedQuizzes: () => {
    return Array.from(get().quizzes.values())
      .filter((quiz) =>
        quiz.isPublished &&
        quiz.content?.questions?.every((q) => !q.isDraft)
      )
      .map((quiz) => ({
        ...quiz,
        content: {
          ...quiz.content,
          questions: quiz.content.questions.filter((q) => !q.isDraft),
        },
      }));
  },
  
  // Update the instructions of a quiz
  updateQuizInstructions: (quizId, instructions) =>
    set((state) => {
      const updated = new Map(state.quizzes);
      const quiz = updated.get(quizId);
      
      if (quiz) {
        const newQuiz = {
          ...quiz,
          content: {
            instructions,
            questions: quiz.content?.questions ?? [],
          },
        };
        
        updated.set(quizId, { ...newQuiz, isPublished: false, });
        saveQuizDraftToLocalStorage(quizId, newQuiz); // persist draft
      }
      
      return { quizzes: updated };
    }),
  
  // Add a question to a quiz
  addQuizQuestion: (quizId, newQuestion) =>
    set((state) => {
      const updated = new Map(state.quizzes);
      const quiz = updated.get(quizId);
      
      if (!quiz) {
        console.warn(`Quiz not found for ID: ${quizId}`);
        return state;
      }
      
      const existingQuestions = quiz.content?.questions ?? [];
      
      const exists = existingQuestions.some((q) => q.id === newQuestion.id);
      if (exists) {
        console.warn(`Question with ID ${newQuestion.id} already exists in quiz ${quizId}`);
        return state;
      }
      
      const draftQuestion = {
        ...newQuestion,
        isDraft: true,
      };
      
      const updatedQuiz = {
        ...quiz,
        isPublished: false,
        updatedAt: new Date().toISOString(),
        content: {
          ...quiz.content,
          questions: [...existingQuestions, draftQuestion],
        },
      };
      
      updated.set(quizId, updatedQuiz);
      saveQuizDraftToLocalStorage(quizId, updatedQuiz); // persist draft
      
      return { quizzes: updated };
    }),
  
  // Add batch quiz questions
  addQuizQuestions: (quizId, questions) =>
    set((state) => {
      const updated = new Map(state.quizzes);
      const quiz = updated.get(quizId);
      
      if (!quiz) {
        console.warn(`Quiz not found for ID: ${quizId}`);
        return state;
      }
      
      const existingQuestions = quiz.content?.questions ?? [];
      const existingIds = new Set(existingQuestions.map((q) => q.id));
      
      // Tag and filter only new questions
      const newQuestions = questions
        .filter((q) => !existingIds.has(q.id))
        .map((q) => ({
          ...q,
          isDraft: true,
        }));
      
      if (newQuestions.length === 0) {
        return state;
      }
      
      const updatedQuiz: Quiz = {
        ...quiz,
        isPublished: false,
        updatedAt: new Date().toISOString(),
        content: {
          ...quiz.content,
          questions: [...existingQuestions, ...newQuestions],
        },
      };
      
      updated.set(quizId, updatedQuiz);
      saveQuizDraftToLocalStorage(quizId, updatedQuiz);
      
      return { quizzes: updated };
    }),
  
  // Update a quiz question
  updateQuizQuestion: (quizId, updatedQuestion) =>
    set((state) => {
      const updated = new Map(state.quizzes);
      const quiz = updated.get(quizId);
      
      if (!quiz) {
        console.warn(`Quiz not found for ID: ${quizId}`);
        return state;
      }
      
      const newQuestions = quiz.content.questions.map((q) =>
        q.id === updatedQuestion.id
          ? { ...updatedQuestion, isDraft: true }
          : q
      );
      
      const newQuiz = {
        ...quiz,
        isPublished: false,
        updatedAt: new Date().toISOString(),
        content: {
          ...quiz.content,
          questions: newQuestions,
        },
      };
      
      updated.set(quizId, newQuiz);
      saveQuizDraftToLocalStorage(quizId, newQuiz); // persist draft
      
      return { quizzes: updated };
    }),
  
  // Delete a quiz question
  deleteQuizQuestion: (quizId, questionId) =>
    set((state) => {
      const updated = new Map(state.quizzes);
      const quiz = updated.get(quizId);
      
      if (!quiz) return state;
      
      const updatedQuiz = {
        ...quiz,
        isPublished: false,
        content: {
          ...quiz.content,
          questions: quiz.content.questions.filter((q) => q.id !== questionId),
        },
      };
      
      updated.set(quizId, updatedQuiz);
      saveQuizDraftToLocalStorage(quizId, updatedQuiz); // persist draft
      
      return { quizzes: updated };
    }),
}));