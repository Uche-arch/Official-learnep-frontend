import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useState,
} from "react";
import {
  DndContext,
  closestCenter,
  DragEndEvent, useSensors, useSensor, PointerSensor, KeyboardSensor,
} from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  arrayMove,
  verticalListSortingStrategy,
  defaultAnimateLayoutChanges,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  FillBlanksQuestion,
  OptionType,
  QuizType,
  QuizTypeComponentHandle,
} from "@/features/quizzes/lib/types/quizTypes";
import TextEditor from "@/components/elements/TextEditor";

// --- Sortable Item Wrapper ---
function SortableOption({
  option,
  index,
  onChange,
  onRemove,
}: {
  option: OptionType;
  index: number;
  onChange: (id: string, text: string) => void;
  onRemove: (index: number) => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: option.id,
    animateLayoutChanges: defaultAnimateLayoutChanges,
  });
  
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.6 : 1,
  };
  
  // Auto-resize textarea function
  const resizeTextArea = (element: HTMLTextAreaElement) => {
    element.style.height = "auto";
    element.style.height = `${element.scrollHeight}px`;
  };
  
  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={`col-12 d-flex ${index === 0 ? "mt-3" : "mt-1"}`}
    >
      <div className="custom-items-listing col-11 col-lg-8 me-4 rounded-1 d-flex flex-row align-items-center">
        <textarea
          value={option.value.text}
          name="option"
          rows={1}
          className="form-control answer-option-textarea bg-transparent shadow-none p-2 fs-4 resize-none overflow-hidden border-0"
          onChange={(e) => onChange(option.id, e.target.value)}
          onInput={(e) => resizeTextArea(e.currentTarget)}
        ></textarea>
      </div>
      <button
        type="button"
        className="btn btn-sm custom-remove-button rounded-circle p-0 align-self-center"
        style={{ width: "30px", height: "30px" }}
        onClick={() => onRemove(index)}
      >
        <span className="svg-icon svg-icon-primary svg-icon-2x">
          <svg
            width="24px"
            height="24px"
            viewBox="0 0 24 24"
            version="1.1"
          >
            <g stroke="none" strokeWidth="1" fill="none" fillRule="evenodd">
              <rect fill="#DD1B16" x="4" y="11" width="16" height="2" rx="1" />
            </g>
          </svg>
        </span>
      </button>
    </div>
  );
}

interface FillBlanksProps {
  initialState?: FillBlanksQuestion;
}

const FillBanks = forwardRef<QuizTypeComponentHandle, FillBlanksProps>(
  ({ initialState }, ref) => {
    const [questionId, setQuestionId] = useState<string>(() =>
      crypto.randomUUID()
    );
    const [question, setQuestion] = useState<string>("");
    const [options, setOptions] = useState<OptionType[]>(
      () => initialState?.options ?? []
    );
    const [newOption, setNewOption] = useState("");
    const [correctFeedback, setCorrectFeedback] = useState("");
    const [wrongFeedback, setWrongFeedback] = useState("");
    const [score, setScore] = useState("2");
    const [answer, setAnswer] = useState("");
    
    // Hydrate state from initialState (for editing)
    useEffect(() => {
      if (initialState) {
        setQuestionId(initialState.id);
        setQuestion(initialState.question ?? "");
        setOptions(initialState.options ?? []);
        setCorrectFeedback(initialState.correctFeedback ?? "");
        setWrongFeedback(initialState.wrongFeedback ?? "");
        setScore(initialState.score ?? "2");
      }
    }, [initialState]);
    
    useImperativeHandle(ref, () => ({
      getQuestion: (): FillBlanksQuestion => ({
        id: questionId,
        type: QuizType.FillBlanks,
        question,
        options,
        correctFeedback,
        wrongFeedback,
        answer,
        score,
      }),
      
      reset: () => {
        const newId = crypto.randomUUID();
        setQuestionId(newId);
        setQuestion("");
        setOptions([]);
        setNewOption("");
        setCorrectFeedback("");
        setWrongFeedback("");
        setScore("0");
      },
    }));
    
    // Handle adding an option
    const handleAddOption = useCallback(() => {
      if (!newOption.trim()) return;
      const id = crypto.randomUUID();
      const textId = crypto.randomUUID();
      
      setOptions((prev) => [
        ...prev,
        {
          id,
          value: {
            id: textId,
            text: newOption.trim(),
          },
        },
      ]);
      setNewOption("");
    }, [newOption]);
    
    // Handle remove options
    const handleRemoveOption = useCallback((index: number) => {
      setOptions((prev) => prev.filter((_, i) => i !== index));
    }, []);
    
    // Handle option change
    const handleOptionChange = useCallback(
      (id: string, newText: string) => {
        setOptions((prev) =>
          prev.map((option) =>
            option.id === id
              ? { ...option, value: { ...option.value, text: newText } }
              : option
          )
        );
      },
      []
    );
    
    // Handle dragend
    const handleDragEnd = (event: DragEndEvent) => {
      const { active, over } = event;
      if (!over || active.id === over.id) return;
      
      setOptions((prev) => {
        const oldIndex = prev.findIndex((opt) => opt.id === active.id);
        const newIndex = prev.findIndex((opt) => opt.id === over.id);
        return arrayMove(prev, oldIndex, newIndex);
      });
    };
    
    // dnd-kit sensors
    const sensors = useSensors(
      useSensor(PointerSensor),
      useSensor(KeyboardSensor)
    );
    
    // Auto resize on render (for new option textarea)
    useLayoutEffect(() => {
      const allTextAreas = document.querySelectorAll<HTMLTextAreaElement>(
        ".possible-answer-textarea, .feedback-textarea, .answer-option-textarea, .answer-textarea"
      );
      
      allTextAreas.forEach((textarea) => {
        textarea.style.height = "auto";
        textarea.style.height = `${textarea.scrollHeight}px`;
      });
    }, [newOption, options, correctFeedback, wrongFeedback, answer]);
    
    return (
      <div className="pb-4">
        {/* Question */}
        <div className="col-12 col-lg-10">
          <div className="mb-1">
            <TextEditor />
          </div>
          <span className="fst-italic text-muted">
            {`Note: Use '_ _' underscores to specify where you would like a blank
            to appear in the text below.`}
          </span>
        </div>
        
        {/* Add Possible Answer Field with Button */}
        <div className="col-lg-12 d-flex mt-10">
          <div className="col-8 me-4">
            <textarea
              value={newOption}
              name="newOption"
              rows={1}
              placeholder="Add possible answer (optional)"
              className="possible-answer-textarea form-control form-control-solid p-4 fs-4 resize-none overflow-hidden rounded-1"
              onChange={(e) => setNewOption(e.target.value)}
              onInput={(e) => {
                e.currentTarget.style.height = "auto";
                e.currentTarget.style.height = `${e.currentTarget.scrollHeight}px`;
              }}
            ></textarea>
          </div>
          <button
            type="button"
            className="btn btn-sm custom-add-button rounded-circle p-0 align-self-center w-30px h-30px"
            onClick={handleAddOption}
          >
            <span className="svg-icon svg-icon-primary svg-icon-2x">
              <svg width="24px" height="24px" viewBox="0 0 24 24">
                <g stroke="none" strokeWidth="1" fill="none" fillRule="evenodd">
                  <rect
                    fill="#04B440"
                    x="4"
                    y="11"
                    width="16"
                    height="2"
                    rx="1"
                  />
                  <rect
                    fill="#04B440"
                    transform="translate(12,12) rotate(-270) translate(-12,-12)"
                    x="4"
                    y="11"
                    width="16"
                    height="2"
                    rx="1"
                  />
                </g>
              </svg>
            </span>
          </button>
        </div>
        
        {/* List of Possible Answers with Sortable */}
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext
            items={options.map((opt) => opt.id)}
            strategy={verticalListSortingStrategy}
          >
            {options.map((option, index) => (
              <SortableOption
                key={option.id}
                option={option}
                index={index}
                onChange={handleOptionChange}
                onRemove={handleRemoveOption}
              />
            ))}
          </SortableContext>
        </DndContext>
        
        {/* Feedback */}
        <div className="col-12 mt-10">
          <h3 className="fs-6 fw-normal text-gray-900">Correct Option Feedback</h3>
          <div className="col-lg-8 mb-6">
            <textarea
              value={correctFeedback}
              name="correctFeedback"
              rows={1}
              placeholder="Type your feedback for correct option here..."
              className="feedback-textarea form-control form-control-lg form-control-solid fs-4 resize-none overflow-hidden rounded-1 p-4 mb-3 mb-lg-0"
              onInput={(e) => {
                e.currentTarget.style.height = "auto";
                e.currentTarget.style.height = `${e.currentTarget.scrollHeight}px`;
              }}
              onChange={(e) => setCorrectFeedback(e.target.value)}
            ></textarea>
          </div>
          
          <h3 className="fs-6 fw-normal text-gray-900">Wrong Option Feedback</h3>
          <div className="col-lg-8">
            <textarea
              value={wrongFeedback}
              name="wrongFeedback"
              rows={1}
              placeholder="Type your feedback for wrong option here..."
              className="feedback-textarea form-control form-control-lg form-control-solid fs-4 overflow-hidden resize-none rounded-1 p-4 mb-3 mb-lg-0"
              onInput={(e) => {
                e.currentTarget.style.height = "auto";
                e.currentTarget.style.height = `${e.currentTarget.scrollHeight}px`;
              }}
              onChange={(e) => setWrongFeedback(e.target.value)}
            ></textarea>
          </div>
        </div>
        
        {/* Score */}
        <div className="col-12 mt-10">
          <h3 className="fs-6 fw-normal text-gray-900">Question Score</h3>
          <div className="col-lg-8">
            <input
              type="number"
              name="score"
              className="form-control form-control-solid fs-4 rounded-1 p-4 mb-3 mb-lg-0"
              maxLength={4}
              value={score}
              onChange={(e) => setScore(e.target.value)}
              autoComplete="off"
              inputMode="numeric"
              pattern="\d*"
            />
          </div>
        </div>
        
        {/* Answer */}
        <div className="col-12 mt-10">
          <h3 className="fs-6 fw-normal text-gray-900">Answer</h3>
          <div className="col-lg-8 mb-6">
            <textarea
              value={answer}
              name="answer"
              rows={2}
              placeholder="Type your answer here..."
              className="answer-textarea form-control form-control-lg form-control-solid fs-4 resize-none overflow-hidden rounded-1 p-4 mb-3 mb-lg-0"
              onInput={(e) => {
                e.currentTarget.style.height = "auto";
                e.currentTarget.style.height = `${e.currentTarget.scrollHeight}px`;
              }}
              onChange={(e) => setAnswer(e.target.value)}
            ></textarea>
          </div>
        </div>
      </div>
    );
  }
);

FillBanks.displayName = "FillBanks";
export default FillBanks;