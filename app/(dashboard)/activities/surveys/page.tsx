import RoleGuard from "@/app/guards/RoleGuard";
import Surveys from "@/features/surveys/ui/pages/Surveys";
import SurveysList from "@/features/surveys/ui/learner/pages/SurveysList";

export default function ListSurveys() {
  return (
    <RoleGuard
      requiredRoles={['admin', 'instructor', 'learner']}
      roleMap={{
        admin: <Surveys />,
        instructor: <Surveys />,
        learner: <SurveysList />,
      }}
    />
  );
}
