import { QuizQuestionType } from "@/features/quizzes/lib/types/QuizTypes";
import { SurveyQuestionType } from "@/features/surveys/lib/types/SurveyTypes";

type URLContent = { url: string; description?: string };

export type LessonContentByTypeMap = {
  [K in LessonContent["type"]]: Extract<LessonContent, { type: K }>["content"];
};

export interface LessonData {
  id: string;
  title: string;
  isDraft: boolean;
  type: LessonContent["type"];
  content: LessonContent["content"];
  moduleId: string;
  index: number;
}

export interface Lesson extends LessonData {
  createdAt: string;
  updatedAt: string;
}

export interface LessonApiResponse {
  id: string;
  title: string;
  type: LessonContent['type'];
  content: LessonContent['content'];
  index: number;
  created_at: string;
  updated_at: string;
}

export type LessonContent =
  | {
  type: "text";
  content: {
    paragraph: {
      id: string;
      content: string;
    }
  };
}
  | {
  type: "video";
  content: {
    video: URLContent & { caption?: string };
  };
}
  | {
  type: "document";
  content: {
    document: URLContent & { title?: string };
  };
}
  | {
  type: "audio";
  content: {
    audio: URLContent & { transcript?: string };
  };
}
  | {
  type: "quiz";
  content: {
    instructions: string;
    questions: QuizQuestionType[]
  };
}
  | {
  type: "survey";
  content: {
    instructions: string;
    questions: SurveyQuestionType[];
  };
}
  | {
  type: "live";
  content: {
    session: {
      platform: string;
      sessionLink: string;
      schedule?: string;
    }
  };
}
  | {
  type: "assignment";
  content: {
    instructions: string;
    tasks: {
      dueDate?: string;
      files?: {
        url: string;
        name: string
      }[]
    };
  };
}
  | {
  type: "web";
  content: URLContent;
}
  | {
  type: "scorm";
  content: {
    packageUrl: string;
    metadata?: Record<string, string>
  };
}