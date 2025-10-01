import { Survey } from "@/features/surveys/lib/types/surveyTypes";

export function mergeSurveyWithDraft(apiSurvey: Survey, draftSurvey?: Survey): Survey {
  const safeApiContent = apiSurvey.content ?? { instructions: "", questions: [] };
  const safeDraftContent = draftSurvey?.content ?? { instructions: "", questions: [] };
  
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
  
  const finalInstructions = draftSurvey?.content.instructions || apiSurvey.content.instructions;
  const allQuestions = [...mergedQuestions, ...newDrafts];
  
  const hasDrafts = allQuestions.some(q => q.isDraft);
  const instructionsChanged = draftSurvey?.content.instructions !== undefined &&
    draftSurvey.content.instructions !== apiSurvey.content.instructions;
  
  const isPublished = !hasDrafts && !instructionsChanged;
  
  return {
    ...apiSurvey,
    isPublished,
    content: {
      instructions: finalInstructions,
      questions: allQuestions,
    },
  };
}
