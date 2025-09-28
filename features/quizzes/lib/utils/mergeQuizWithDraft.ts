import { Quiz } from "@/features/quizzes/lib/types/quizTypes";

export function mergeQuizWithDraft(apiQuiz: Quiz, draftQuiz?: Quiz): Quiz {
  const safeApiContent = apiQuiz.content ?? { instructions: "", questions: [] };
  const safeDraftContent = draftQuiz?.content ?? { instructions: "", questions: [] };
  
  const draftQuestionMap = new Map(safeDraftContent.questions.map(q => [q.id, q]));
  
  const mergedQuestions = safeApiContent.questions.map((apiQ) => {
    const draftQ = draftQuestionMap.get(apiQ.id);
    if (!draftQ) return apiQ;
    
    const isDifferent = JSON.stringify(draftQ) !== JSON.stringify(apiQ);
    
    return isDifferent
      ? { ...draftQ, isDraft: true }
      : apiQ;
  });
  
  const apiIds = new Set(safeApiContent.questions.map(q => q.id));
  const newDrafts = safeDraftContent.questions
    .filter(q => !apiIds.has(q.id))
    .map(q => ({ ...q, isDraft: true }));
  
  const finalInstructions = draftQuiz?.content.instructions || apiQuiz.content.instructions;
  const allQuestions = [...mergedQuestions, ...newDrafts];
  
  const hasDraft = allQuestions.some(q => q.isDraft);
  const instructionsChanged =
    draftQuiz?.content.instructions !== undefined &&
    draftQuiz.content.instructions.trim() !== safeApiContent.instructions.trim();
  
  const isPublished = !hasDraft && !instructionsChanged;
  
  return {
    ...apiQuiz,
    isPublished,
    content: {
      instructions: finalInstructions,
      questions: allQuestions,
    },
  };
}
