"use client";

import { useCallback, useState } from "react";
import { QuizSettings } from "@/features/quizzes/lib/types/quizTypes";

export const defaultQuizSettings = {
  randomization: {
    shuffleQuestions: false,
    shufflePossibleAnswers: false,
  },
  repetitions: {
    allowRepetitions: "if not passed",
    maximumNumberOfAttempts: false,
    attempts: 2,
  },
  behaviour: {
    allowMovement: false,
    checkAnswers: false,
    abandonImmediately: false,
  },
  pagination: {
    showMultipleQuestions: false,
    numberOfQuestions: 6,
  },
  security: {
    requirePassword: false,
  },
  completion: {
    showCorrectAnswer: "when passed",
    showGivenAnswer: true,
    showCorrectIncorrectLabel: true,
    showScore: true,
    showStats: false,
    hideQuestionsAnsweredCorrectly: false,
    showFeedback: "always",
  },
  message: {
    passed: "",
    notPassed: "",
  },
}

const useQuizSettings = (initial?: Partial<QuizSettings>) => {
  const [settings, setSettings] = useState<QuizSettings>({
    ...defaultQuizSettings,
    ...initial,
    randomization: {
      ...defaultQuizSettings.randomization,
      ...initial?.randomization,
    },
    repetitions: {
      ...defaultQuizSettings.repetitions,
      ...initial?.repetitions,
    },
    behaviour: {
      ...defaultQuizSettings.behaviour,
      ...initial?.behaviour,
    },
    pagination: {
      ...defaultQuizSettings.pagination,
      ...initial?.pagination,
    },
    security: {
      ...defaultQuizSettings.security,
      ...initial?.security,
    },
    completion: {
      ...defaultQuizSettings.completion,
      ...initial?.completion,
    },
    message: {
      ...defaultQuizSettings.message,
      ...initial?.message,
    },
  });
  
  const setRandomization = useCallback((updates: Partial<QuizSettings["randomization"]>) => {
    setSettings(prev => ({
      ...prev,
      randomization: {
        ...prev.randomization,
        ...updates,
      },
    }));
  }, []);
  
  const setRepetitions = useCallback((updates: Partial<QuizSettings["repetitions"]>) => {
    setSettings(prev => ({
      ...prev,
      repetitions: {
        ...prev.repetitions,
        ...updates,
      },
    }));
  }, []);
  
  const setBehaviour = useCallback((updates: Partial<QuizSettings["behaviour"]>) => {
    setSettings(prev => ({
      ...prev,
      behaviour: {
        ...prev.behaviour,
        ...updates,
      },
    }));
  }, []);
  
  const setPagination = useCallback((updates: Partial<QuizSettings["pagination"]>) => {
    setSettings(prev => ({
      ...prev,
      pagination: {
        ...prev.pagination,
        ...updates,
      },
    }));
  }, []);
  
  const setSecurity = useCallback((updates: Partial<QuizSettings["security"]>) => {
    setSettings(prev => ({
      ...prev,
      security: {
        ...prev.security,
        ...updates,
      },
    }));
  }, []);
  
  const setCompletion = useCallback((updates: Partial<QuizSettings["completion"]>) => {
    setSettings(prev => ({
      ...prev,
      completion: {
        ...prev.completion,
        ...updates,
      },
    }));
  }, []);
  
  const setMessage = useCallback((updates: Partial<QuizSettings["message"]>) => {
    setSettings(prev => ({
      ...prev,
      message: {
        ...prev.message,
        ...updates,
      },
    }));
  }, []);
  
  return {
    settings,
    setSettings,
    setRandomization,
    setRepetitions,
    setBehaviour,
    setPagination,
    setSecurity,
    setCompletion,
    setMessage,
  };
};

export default useQuizSettings;