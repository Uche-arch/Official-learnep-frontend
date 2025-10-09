import RoleGuard from "@/app/guards/RoleGuard";
import Quizzes from "@/features/quizzes/ui/pages/Quizzes";
import QuizzesList from "@/features/quizzes/ui/learner/pages/QuizzesList";

export default function ListQuizzes() {
  return (
    <RoleGuard
      requiredRoles={['admin', 'instructor', 'learner']}
      roleMap={{
        admin: <Quizzes />,
        instructor: <Quizzes />,
        learner: <QuizzesList />
      }}
    />
  );
};
