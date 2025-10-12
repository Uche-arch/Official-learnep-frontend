import RoleGuard from "@/app/guards/RoleGuard";
import SurveyForm from "@/features/surveys/ui/pages/SurveyForm";

export default function Survey() {
  return (
    <RoleGuard requiredRoles={["admin", "instructor", "learner"]}>
      <SurveyForm />
    </RoleGuard>
  );
}
