import RoleGuard from "@/app/guards/RoleGuard";
import CreateSurveyContent from "@/features/surveys/ui/pages/CreateSurveyContent";

export default function SurveyContent() {
  return (
    <RoleGuard requiredRoles={['admin', 'instructor']}>
      <CreateSurveyContent />
    </RoleGuard>
  );
}
