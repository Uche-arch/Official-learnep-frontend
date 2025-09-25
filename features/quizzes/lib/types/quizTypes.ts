import { Dayjs } from "dayjs";

type OmitDraft<T> = T extends unknown ? Omit<T, "isDraft"> : never;

interface QuizBase {
  title: string;
  duration: string | number;
  status: string;
  score: string | number;
  time: string;
}

export interface QuizContent {
  instructions: string;
  questions: QuizQuestionType[];
}

export type QuizContentPayload = Omit<QuizContent, "questions"> & {
  questions: OmitDraft<QuizQuestionType>[];
};

export interface QuizData extends QuizBase {
  groups: string[];
  startDate?: Dayjs;
  endDate?: Dayjs;
}

export interface Quiz extends QuizBase {
  id: string;
  slug: string;
  groups: string[];
  groupTitles: string[];
  settings: QuizSettings;
  content: QuizContent;
  startDate?: string;
  endDate?: string;
  createdAt: string;
  updatedAt: string;
  isPublished?: boolean;
}

export interface RawQuizSettings {
  randomization: {
    shuffle_questions: boolean;
    shuffle_possible_answers: boolean;
  };
  repetitions: {
    allow_repetitions: string;
    maximum_number_of_attempts: boolean;
    attempts: number;
  };
  behaviour: {
    allow_movement: boolean;
    check_answers: boolean;
    abandon_immediately: boolean;
  };
  pagination: {
    show_multiple_questions: boolean;
    number_of_questions: number;
  };
  security: {
    require_password: boolean;
  };
  completion: {
    show_correct_answer: string;
    show_given_answer: boolean;
    show_correct_incorrect_label: boolean;
    show_score: boolean;
    show_stats: boolean;
    hide_questions_answered_correctly: boolean;
    show_feedback: string;
  };
  message: {
    passed: string;
    not_passed: string;
  };
}

export interface QuizSettings {
  randomization: {
    shuffleQuestions: boolean;
    shufflePossibleAnswers: boolean;
  };
  repetitions: {
    allowRepetitions: string;
    maximumNumberOfAttempts: boolean;
    attempts: number;
  };
  behaviour: {
    allowMovement: boolean;
    checkAnswers: boolean;
    abandonImmediately: boolean;
  };
  pagination: {
    showMultipleQuestions: boolean;
    numberOfQuestions: number;
  };
  security: {
    requirePassword: boolean;
  };
  completion: {
    showCorrectAnswer: string;
    showGivenAnswer: boolean;
    showCorrectIncorrectLabel: boolean;
    showScore: boolean;
    showStats: boolean;
    hideQuestionsAnsweredCorrectly: boolean;
    showFeedback: string;
  };
  message: {
    passed: string;
    notPassed: string;
  };
}

export interface QuizPayload extends QuizBase {
  startDate?: string;
  endDate?: string;
}

export interface QuizApiResponse extends QuizBase {
  url: string;
  id: string;
  groups: string[];
  group_titles: string[];
  slug: string;
  settings: RawQuizSettings;
  content: QuizContent;
  start_date: string;
  end_date: string;
  created_at: string;
  updated_at: string;
}

export enum QuizType {
  MultipleChoice = "multipleChoice",
  FillBlanks = "fillBlanks",
}

export type OptionType = {
  id: string;
  value: {
    id: string;
    text: string;
  };
};

export interface QuizMultipleChoiceQuestion {
  id: string;
  type: QuizType.MultipleChoice;
  question: string;
  options: OptionType[];
  single: boolean;
  correctFeedback: string;
  wrongFeedback: string;
  score: string;
  answer: string | string[];
  userAnswer?: string | string[];
  isDraft?: boolean;
}

export interface FillBlanksQuestion {
  id: string;
  type: QuizType.FillBlanks;
  question: string;
  options: OptionType[];
  correctFeedback: string;
  wrongFeedback: string;
  score: string;
  answer: string | string[];
  userAnswer?: string | string[];
  isDraft?: boolean;
}

export type QuizQuestionType =
  | QuizMultipleChoiceQuestion
  | FillBlanksQuestion
// | MatchPairsQuestion
// | OrderingQuestion
// | RandomizeQuestion
// | ExistingQuestion;

export type QuizInitialStateMap = {
  [QuizType.MultipleChoice]: QuizMultipleChoiceQuestion,
  [QuizType.FillBlanks]: FillBlanksQuestion,
}

export interface QuizTypeComponentHandle {
  getQuestion: () => QuizQuestionType;
  reset: () => void;
}

// Define the shape of your context object returned from onMutate
export interface MutationContext {
  previousQuizzes?: Quiz[];
}