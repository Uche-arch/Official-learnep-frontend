import { QuizMultipleChoiceQuestion } from "@/features/quizzes/lib/types/quizTypes";
import { stripHtml } from "@/lib/utils/stripHtml";

type MultipleChoiceQuizProps = {
  question: QuizMultipleChoiceQuestion;
  selected: string | string[] | undefined;
  onAnswerChange: (answer: string | string[]) => void;
};

export default function MultipleChoiceQuiz({
  question,
  selected,
  onAnswerChange,
}: MultipleChoiceQuizProps) {
  const handleChange = (optionId: string) => {
    if (question.single) {
      onAnswerChange(optionId);
    } else {
      const selectedArray = Array.isArray(selected) ? selected : [];
      const updated = selectedArray.includes(optionId)
        ? selectedArray.filter((id) => id !== optionId)
        : [...selectedArray, optionId];
      onAnswerChange(updated);
    }
  };
  
  const isChecked = (optionId: string): boolean => {
    if (question.single) {
      return selected === optionId;
    }
    return Array.isArray(selected) && selected.includes(optionId);
  };
  
  return (
    <>
      {/* Quiz Question */}
      <div className="fs-2 fw-bold text-black mt-1">{stripHtml(question.question)}</div>
      
      {/* Quiz Question Options */}
      {question.options.map((option, index) => (
        <div
          key={option.id}
          className={`${index === 0 ? "mt-6" : "mt-4"} p-6 rounded`}
          style={{border: "1px solid #DBDFE9"}}
        >
          <label className="custom-items-listing d-flex align-items-center bg-transparent gap-6">
            <input
              key={option.id}
              type={question.single ? "radio" : "checkbox"}
              name={`${question.type}-${question.id}`}
              checked={isChecked(option.id)}
              onChange={() => handleChange(option.id)}
              className="form-check-input w-20px h-20px"
              style={{border: "1px solid #99A1B7"}}
            />
            
            <span className="fs-3 text-gray-700 fw-light">{option.value.text}</span>
          </label>
        </div>
      ))}
    </>
  );
};
