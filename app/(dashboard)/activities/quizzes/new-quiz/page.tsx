import RoleGuard from "@/app/guards/RoleGuard";
import QuizForm from "@/features/quizzes/ui/pages/QuizForm";

export default function NewQuiz() {
  return (
    <RoleGuard requiredRoles={["admin", "instructor"]}>
      <QuizForm />
    </RoleGuard>
  )
}
