import { QuizSettings, RawQuizSettings } from "@/features/quizzes/lib/types/quizTypes";

// Type guard for RawQuizSettings
export function isRawQuizSettings(obj: unknown): obj is RawQuizSettings {
  if (typeof obj !== "object" || obj === null) return false;
  const maybe = obj as Record<string, unknown>;
  
  return (
    typeof maybe.randomization === "object" &&
    typeof maybe.repetitions === "object" &&
    typeof maybe.behaviour === "object" &&
    typeof maybe.pagination === "object" &&
    typeof maybe.security === "object" &&
    typeof maybe.completion === "object" &&
    typeof maybe.message === "object"
  );
}

// Conversion from RawQuizSettings to QuizSettings
export const fromRawQuizSettings = (raw?: unknown): QuizSettings => {
  if (!isRawQuizSettings(raw)) {
    // fallback to defaults (you can import defaultQuizSettings instead)
    return {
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
        showCorrectAnswer: "When passed",
        showGivenAnswer: true,
        showCorrectIncorrectLabel: true,
        showScore: true,
        showStats: false,
        hideQuestionsAnsweredCorrectly: false,
        showFeedback: "Always",
      },
      message: {
        passed: "",
        notPassed: "",
      },
    };
  }
  
  return {
    randomization: {
      shuffleQuestions: raw.randomization.shuffle_questions,
      shufflePossibleAnswers: raw.randomization.shuffle_possible_answers,
    },
    repetitions: {
      allowRepetitions: raw.repetitions.allow_repetitions,
      maximumNumberOfAttempts: raw.repetitions.maximum_number_of_attempts,
      attempts: raw.repetitions.attempts,
    },
    behaviour: {
      allowMovement: raw.behaviour.allow_movement,
      checkAnswers: raw.behaviour.check_answers,
      abandonImmediately: raw.behaviour.abandon_immediately,
    },
    pagination: {
      showMultipleQuestions: raw.pagination.show_multiple_questions,
      numberOfQuestions: raw.pagination.number_of_questions,
    },
    security: {
      requirePassword: raw.security.require_password,
    },
    completion: {
      showCorrectAnswer: raw.completion.show_correct_answer,
      showGivenAnswer: raw.completion.show_given_answer,
      showCorrectIncorrectLabel: raw.completion.show_correct_incorrect_label,
      showScore: raw.completion.show_score,
      showStats: raw.completion.show_stats,
      hideQuestionsAnsweredCorrectly: raw.completion.hide_questions_answered_correctly,
      showFeedback: raw.completion.show_feedback,
    },
    message: {
      passed: raw.message.passed,
      notPassed: raw.message.not_passed,
    },
  };
};
