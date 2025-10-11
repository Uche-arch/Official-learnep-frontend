import RoleGuard from "@/app/guards/RoleGuard";
import CreateQuizContent from "@/features/quizzes/ui/pages/CreateQuizContent";

export default function QuizContent() {
  return (
    <RoleGuard requiredRoles={["admin", "instructor"]}>
      <CreateQuizContent />
    </RoleGuard>
  );
}
