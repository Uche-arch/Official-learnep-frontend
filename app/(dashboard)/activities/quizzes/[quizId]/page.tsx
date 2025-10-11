import RoleGuard from "@/app/guards/RoleGuard";
import QuizForm from "@/features/quizzes/ui/pages/QuizForm";
import ViewQuiz from "@/features/quizzes/ui/learner/pages/ViewQuiz";

export default function Quiz() {
  return (
    <RoleGuard
      requiredRoles={['admin', 'instructor', 'learner']}
      roleMap={{
        admin: <QuizForm />,
        instructor: <QuizForm />,
        learner: <ViewQuiz />,
      }}
    />
  );
}
