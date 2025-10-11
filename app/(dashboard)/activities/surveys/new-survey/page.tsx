import RoleGuard from "@/app/guards/RoleGuard";
import SurveyForm from "@/features/surveys/ui/pages/SurveyForm";

export default function NewSurvey() {
  return (
    <RoleGuard requiredRoles={['admin', 'instructor']}>
      <SurveyForm />
    </RoleGuard>
  );
}
