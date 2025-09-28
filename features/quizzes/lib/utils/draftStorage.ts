import { Quiz } from "@/features/quizzes/lib/types/quizTypes";

function loadQuizDraftsFromLocalStorage(quizId: string ): Record<string, Quiz> {
  try {
    const stored = localStorage.getItem(`quizDraft-${quizId}`);
    return stored ? JSON.parse(stored) : {};
  } catch {
    return {};
  }
}

export function saveQuizDraftToLocalStorage(quizId: string, quiz: Quiz) {
  const drafts = loadQuizDraftsFromLocalStorage(quizId);
  drafts[quizId] = quiz;
  localStorage.setItem(`quizDraft-${quizId}`, JSON.stringify(drafts));
}

export function getQuizDraftFromLocalStorage(quizId: string): Quiz | undefined {
  const drafts = loadQuizDraftsFromLocalStorage(quizId);
  return drafts[quizId];
}
