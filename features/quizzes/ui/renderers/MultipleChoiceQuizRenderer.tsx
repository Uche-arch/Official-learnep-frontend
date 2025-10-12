import { QuizMultipleChoiceQuestion } from "@/features/quizzes/lib/types/quizTypes";

type MultipleChoiceProps = {
  quiz: QuizMultipleChoiceQuestion;
};

export default function MultipleChoiceQuizRenderer({ quiz }: MultipleChoiceProps) {
  return (
    <>
      {quiz.options.map((option) => (
        <div key={option.id} className="mb-3">
          <label className="custom-items-listing d-flex align-items-center bg-transparent gap-3">
            <input
              key={option.id}
              type={quiz.single ? "radio" : "checkbox"}
              name={`${quiz.type}-${quiz.id}`}
              checked={quiz.answer.includes(option.id)}
              className="form-check-input w-15px h-15px"
              readOnly
            />
            <span>{option.value.text}</span>
          </label>
        </div>
      ))}
      <div className="mt-3">
        <strong>Correct Feedback:</strong> {quiz.correctFeedback || "—"}
      </div>
      <div>
        <strong>Wrong Feedback:</strong> {quiz.wrongFeedback || "—"}
      </div>
      <div>
        <strong>Score:</strong> {quiz.score}
      </div>
    </>
  );
}
