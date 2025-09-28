import { FillBlanksQuestion } from "@/features/quizzes/lib/types/quizTypes";

type FillBlanksProps = {
  quiz: FillBlanksQuestion;
};

export default function FillBlanksQuizRenderer({ quiz }: FillBlanksProps) {
  return (
    <>
      <h5>Possible Answers</h5>
      {quiz.options.map((option) => (
        <div key={option.id} className="mb-3">
          <label className="custom-items-listing d-flex align-items-center bg-transparent gap-3">
            <span>{option.value.text}</span>
          </label>
        </div>
      ))}
      <div className="mt-3"><strong>Correct Feedback:</strong> {quiz.correctFeedback || "—"}</div>
      <div><strong>Wrong Feedback:</strong> {quiz.wrongFeedback || "—"}</div>
      <div><strong>Score:</strong> {quiz.score}</div>
    </>
  );
};
