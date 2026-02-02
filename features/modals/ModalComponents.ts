import { QuizQuestionType } from "@/features/quizzes/lib/types/quizTypes";
import { SurveyQuestionType } from "@/features/surveys/lib/types/surveyTypes";
import QuizModal from "@/features/courses/ui/pages/content/quiz/QuizModal";
import SurveyModal from "@/features/courses/ui/pages/content/survey/SurveyModal";
import InQuizSettings from "@/features/quizzes/settings/InQuizSettings";
import InCourseSettings from "@/features/courses/settings/InCourseSettings";
import InSurveySettings from "@/features/surveys/settings/InSurveySettings";
import InAssignmentSettings from "@/features/assignments/settings/InAssignmentSettings";
import LockAccount from "@/features/settings/security/ui/LockAccount";
import EnforcePasswordChange from "@/features/settings/security/ui/EnforcePasswordChange";

export interface BaseModalProps {
  show: boolean;
  onClose: () => void;
}

export interface GamificationModalProps extends BaseModalProps {
  initialState: boolean;
  onSave: (enabled: boolean) => void;
}

export interface LockAccountModalProps extends BaseModalProps {
  initialState: boolean;
  onSave: (enabled: boolean, fields?: string[]) => void;
}

export interface EnforcePasswordChangeModalProps extends BaseModalProps {
  initialState: boolean;
  onSave: (enabled: boolean, days?: number) => void;
}

export interface InCourseSettingsModalProps {
  courseId: string;
}

export interface InAssignmentSettingsModalProps {
  assignmentId: string;
}

export interface InSurveySettingsModalProps {
  surveyId: string;
}

export interface InQuerySettingsModalProps {
  queryId: string;
}

export interface QuizModalProps extends BaseModalProps {
  type: QuizQuestionType["type"];
  label: string;
  initialState: QuizQuestionType | undefined;
  onSave: (data: QuizQuestionType) => void;
}

export interface SurveyModalProps extends BaseModalProps {
  type: SurveyQuestionType["type"];
  label: string;
  initialState: SurveyQuestionType | undefined;
  onSave: (data: SurveyQuestionType) => void;
}

export const modalComponents = {
  // points: Points,
  // badges: Badges,
  // levels: Levels,
  // badgeSet: BadgeSet,
  // rewards: Rewards,
  // leaderboard: Leaderboard,
  enforcePasswordChange: EnforcePasswordChange,
  lockAccountAfterFailedLogins: LockAccount,
  inCourseSettings: InCourseSettings,
  inAssignmentSettings: InAssignmentSettings,
  inQuizSettings: InQuizSettings,
  inSurveySettings: InSurveySettings,
  quiz: QuizModal,
  survey: SurveyModal,
} as const;

export type ModalPropsMap = {
  points: GamificationModalProps,
  badges: GamificationModalProps,
  levels: GamificationModalProps,
  badgeSet: GamificationModalProps,
  rewards: GamificationModalProps,
  leaderboard: GamificationModalProps,
  enforcePasswordChange: EnforcePasswordChangeModalProps,
  lockAccountAfterFailedLogins: LockAccountModalProps,
  inCourseSettings: InCourseSettingsModalProps,
  inAssignmentSettings: InAssignmentSettingsModalProps,
  inQuizSettings: InQuerySettingsModalProps,
  inSurveySettings: InSurveySettingsModalProps,
  quiz: QuizModalProps,
  survey: SurveyModalProps,
};