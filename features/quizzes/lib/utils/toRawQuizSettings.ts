import { QuizSettings, RawQuizSettings } from "@/features/quizzes/lib/types/quizTypes";

export function toRawQuizSettings(settings: QuizSettings): RawQuizSettings {
  return {
    randomization: {
      shuffle_questions: settings.randomization.shuffleQuestions,
      shuffle_possible_answers: settings.randomization.shufflePossibleAnswers,
    },
    repetitions: {
      allow_repetitions: settings.repetitions.allowRepetitions,
      maximum_number_of_attempts: settings.repetitions.maximumNumberOfAttempts,
      attempts: settings.repetitions.attempts,
    },
    behaviour: {
      allow_movement: settings.behaviour.allowMovement,
      check_answers: settings.behaviour.checkAnswers,
      abandon_immediately: settings.behaviour.abandonImmediately,
    },
    pagination: {
      show_multiple_questions: settings.pagination.showMultipleQuestions,
      number_of_questions: settings.pagination.numberOfQuestions,
    },
    security: {
      require_password: settings.security.requirePassword,
    },
    completion: {
      show_correct_answer: settings.completion.showCorrectAnswer,
      show_given_answer: settings.completion.showGivenAnswer,
      show_correct_incorrect_label: settings.completion.showCorrectIncorrectLabel,
      show_score: settings.completion.showScore,
      show_stats: settings.completion.showStats,
      hide_questions_answered_correctly: settings.completion.hideQuestionsAnsweredCorrectly,
      show_feedback: settings.completion.showFeedback,
    },
    message: {
      passed: settings.message.passed,
      not_passed: settings.message.notPassed,
    },
  };
}
