import { Dayjs } from "dayjs";
import { PollOption } from "@/features/surveys/lib/types/pollType";
import { LikertScaleData } from "@/features/surveys/lib/types/likertType";

type OmitDraft<T> = T extends unknown ? Omit<T, "isDraft"> : never;

interface SurveyBase  {
  title: string;
  groups: string[];
}

export interface SurveyContent {
  instructions: string;
  questions: SurveyQuestionType[];
}

export type SurveyContentPayload = Omit<SurveyContent, "questions"> & {
  questions: OmitDraft<SurveyQuestionType>[];
};

export interface SurveyData extends SurveyBase {
  startDate: Dayjs;
  endDate: Dayjs;
}

export interface SurveyPayload extends SurveyBase {
  startDate: string;
  endDate: string;
}

export interface Survey extends SurveyBase {
  id: string;
  slug: string;
  groupTitles: string[];
  settings: SurveySettings;
  startDate: string;
  endDate: string;
  createdAt: string;
  updatedAt: string;
  content: SurveyContent;
  isPublished?: boolean;
}

export interface RawSurveySettings {
  record_video: boolean;
  record_audio: boolean;
}

export interface SurveySettings {
  recordVideo: boolean;
  recordAudio: boolean;
}

export interface SurveyApiResponse extends SurveyBase  {
  url: string;
  id: string;
  group_titles: string[];
  slug: string;
  settings: RawSurveySettings;
  start_date: string;
  end_date: string;
  content: SurveyContent;
  created_at: string;
  updated_at: string;
}

export enum SurveyType {
  LikertScale = "likertScale",
  Poll = "poll",
  MultipleChoice = "multipleChoice",
}

export type OptionType = {
  id: string;
  value: {
    id: string;
    text: string;
  };
};

export interface LikertQuestion {
  id: string;
  type: SurveyType.LikertScale;
  title: string;
  items: LikertScaleData[];
  isDraft?: boolean;
}

export interface PollQuestion {
  id: string;
  type: SurveyType.Poll;
  question: string;
  single: boolean;
  options: PollOption[];
  isDraft?: boolean;
}

export interface SurveyMultiChoiceQuestion {
  id: string,
  type: SurveyType.MultipleChoice,
  question: string,
  options: OptionType[],
  single: boolean,
  isDraft?: boolean;
}

export type SurveyQuestionType =
  | LikertQuestion
  | PollQuestion
  | SurveyMultiChoiceQuestion;

export type SurveyInitialStateMap = {
  [SurveyType.LikertScale]: LikertQuestion;
  [SurveyType.Poll]: PollQuestion;
  [SurveyType.MultipleChoice]: SurveyMultiChoiceQuestion;
};

export interface SurveyTypeComponentHandle {
  getQuestion: () => SurveyQuestionType;
  reset: () => void;
}

// Define the shape of your context object returned from onMutate
export interface MutationContext {
  previousSurveys?: Survey[];
}