"use client";

import React, { useMemo } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { ROUTES } from "@/lib/constants/routes";
import { SurveyType } from "@/features/surveys/lib/types/surveyTypes";
import { showToast } from "@/lib/managers/toastManager";
import { isSurveyType } from "@/features/surveys/lib/utils/typeGuards";
import AddPollSurvey from "@/features/surveys/ui/pages/AddPollSurvey";
import AddLikertSurvey from "@/features/surveys/ui/pages/AddLikertSurvey";
import AddSurveyContent from "@/features/surveys/ui/pages/AddSurveyContent";
import AddMultipleChoiceSurvey from "@/features/surveys/ui/pages/AddMultipleChoiceSurvey";

const componentMap: Partial<Record<SurveyType, React.FC<{ surveyId: string }>>> = {
  likertScale: AddLikertSurvey,
  poll: AddPollSurvey,
  multipleChoice: AddMultipleChoiceSurvey,
};

export default function CreateSurveyContent() {
  const params = useParams<{ surveyId: string }>();
  const searchParams = useSearchParams();
  const router = useRouter();
  
  const surveyId = params?.surveyId;
  const type = searchParams.get("type");
  
  const isValidType = useMemo(() => type && isSurveyType(type), [type]);
  const Component = isValidType ? componentMap[type as SurveyType] : undefined;
  
  if (!surveyId) return null;
  
  if (type && (!isValidType || !Component)) {
    router.replace(ROUTES.DASHBOARD.ACTIVITIES.SURVEY.CREATE_SURVEY_CONTENT(surveyId));
    showToast("Unsupported survey type.", { type: "warning", autoClose: 3000 });
  }
  
  // No query param or unknown component: fall back to AddSurveyContent
  if (!type || !Component) {
    return <AddSurveyContent />;
  }
  
  return <Component surveyId={surveyId} />
}
