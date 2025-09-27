"use client";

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
  DragEndEvent,
  useSensors,
  useSensor,
  PointerSensor,
  KeyboardSensor,
} from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
  arrayMove,
  defaultAnimateLayoutChanges,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

import TextEditor from "@/components/elements/TextEditor";
import ToggleSwitch from "@/components/elements/ToggleSwitch";
import {
  OptionType,
  QuizMultipleChoiceQuestion,
  QuizType,
  QuizTypeComponentHandle,
} from "@/features/quizzes/lib/types/quizTypes";

interface QuizMultipleChoiceProps {
  initialState?: QuizMultipleChoiceQuestion;
}

interface SortableOptionProps {
  option: OptionType;
  index: number;
  single: boolean;
  answer: string | string[];
  handleAnswerSelect: (id: string) => void;
  handleOptionChange: (id: string, text: string) => void;
  handleRemoveOption: (index: number) => void;
}

function SortableOption({
  option,
  index,
  single,
  answer,
  handleAnswerSelect,
  handleOptionChange,
  handleRemoveOption,
}: SortableOptionProps) {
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
    opacity: isDragging ? 0.5 : 1,
  };
  
  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`d-flex w-100 ${index === 0 ? "mt-3" : "mt-1"}`}
      {...attributes}
    >
      <div className="custom-items-listing col-11 col-lg-8 ps-3 me-4 rounded-1 d-flex flex-row align-items-center">
        <input
          type={single ? "radio" : "checkbox"}
          className="form-check-input me-1 w-20px h-20px"
          checked={
            Array.isArray(answer)
              ? answer.includes(option.id)
              : answer === option.id
          }
          onChange={() => handleAnswerSelect(option.id)}
        />
        <textarea
          value={option.value.text}
          rows={1}
          className="option-textarea form-control bg-transparent overflow-hidden px-2 p-4 fs-4 resize-none shadow-none border-0"
          onChange={(e) => handleOptionChange(option.id, e.target.value)}
        ></textarea>
        
        {/* Drag Handle */}
        <span className="w-30px cursor-drag" {...listeners}>
          <span className="drag-icon">
            <span className="dot-grid">
              <span className="dot"></span>
              <span className="dot"></span>
              <span className="dot"></span>
              <span className="dot"></span>
              <span className="dot"></span>
              <span className="dot"></span>
            </span>
          </span>
        </span>
      </div>
      
      <button
        type="button"
        className="btn btn-sm custom-remove-button rounded-circle p-0 align-self-center w-30px h-30px"
        onClick={() => handleRemoveOption(index)}
      >
        <span className="svg-icon svg-icon-primary svg-icon-2x">
          <svg width="24px" height="24px" viewBox="0 0 24 24" version="1.1">
            <g stroke="none" strokeWidth="1" fill="none" fillRule="evenodd">
              <rect fill="#DD1B16" x="4" y="11" width="16" height="2" rx="1" />
            </g>
          </svg>
        </span>
      </button>
    </div>
  );
}

const QuizMultipleChoice = forwardRef<
  QuizTypeComponentHandle,
  QuizMultipleChoiceProps
>(({ initialState }, ref) => {
  const [questionId, setQuestionId] = useState<string>(() =>
    crypto.randomUUID()
  );
  const [question, setQuestion] = useState<string>("");
  const [options, setOptions] = useState<OptionType[]>(
    () => initialState?.options ?? []
  );
  const [newOption, setNewOption] = useState("");
  const [single, setSingle] = useState(() => initialState?.single ?? true);
  const [correctFeedback, setCorrectFeedback] = useState("");
  const [wrongFeedback, setWrongFeedback] = useState("");
  const [score, setScore] = useState("2");
  const [answer, setAnswer] = useState<string | string[]>(() =>
    initialState?.answer ?? (single ? "" : [])
  );
  
  // Hydrate state from initialState (for editing)
  useEffect(() => {
    if (initialState) {
      setQuestionId(initialState.id);
      setQuestion(initialState.question ?? "");
      setOptions(initialState.options ?? []);
      setSingle(initialState.single ?? true);
      setCorrectFeedback(initialState.correctFeedback ?? "");
      setWrongFeedback(initialState.wrongFeedback ?? "");
      setScore(initialState.score ?? "2");
      setAnswer(initialState.answer ?? (initialState.single ? "" : []));
    }
  }, [initialState]);
  
  useImperativeHandle(ref, () => ({
    getQuestion: (): QuizMultipleChoiceQuestion => ({
      id: questionId,
      type: QuizType.MultipleChoice,
      question,
      options,
      single,
      correctFeedback,
      wrongFeedback,
      score,
      answer,
    }),
    
    reset: () => {
      const newId = crypto.randomUUID();
      setQuestionId(newId);
      setQuestion("");
      setOptions([]);
      setNewOption("");
      setSingle(true);
      setCorrectFeedback("");
      setWrongFeedback("");
      setScore("0");
      setAnswer([]);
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
  const handleRemoveOption = useCallback(
    (index: number) => {
      setOptions((prevOptions) => {
        const removedOptionId = prevOptions[index].id;
        const newOptions = prevOptions.filter((_, i) => i !== index);
        
        setAnswer((prevAnswer) => {
          if (single) {
            return prevAnswer === removedOptionId ? "" : prevAnswer;
          } else {
            const currentAnswer = Array.isArray(prevAnswer)
              ? prevAnswer
              : prevAnswer
                ? [prevAnswer]
                : [];
            return currentAnswer.filter((id) => id !== removedOptionId);
          }
        });
        
        return newOptions;
      });
    },
    [single]
  );
  
  // Handle selecting and option as an answer
  const handleAnswerSelect = useCallback(
    (id: string) => {
      setAnswer((prev) => {
        if (single) {
          return id;
        } else {
          const currentAnswer = Array.isArray(prev) ? prev : [];
          return currentAnswer.includes(id)
            ? currentAnswer.filter((ans) => ans !== id)
            : [...currentAnswer, id];
        }
      });
    },
    [single]
  );
  
  // Handle changing of a selected option
  const handleOptionChange = useCallback((id: string, newText: string) => {
    setOptions((prev) =>
      prev.map((option) =>
        option.id === id
          ? { ...option, value: { ...option.value, text: newText } }
          : option
      )
    );
  }, []);
  
  const resizeTextArea = (element: HTMLTextAreaElement) => {
    element.style.height = "auto";
    element.style.height = `${element.scrollHeight}px`;
  };
  
  useLayoutEffect(() => {
    const allTextAreas = document.querySelectorAll<HTMLTextAreaElement>(
      ".option-textarea, .feedback-textarea, .new-option-textarea"
    );
    allTextAreas.forEach((textarea) => {
      resizeTextArea(textarea);
    });
  }, [newOption]);
  
  // dnd-kit sensors
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor)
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
  
  return (
    <div className="pb-4">
      {/* Question */}
      <div className="col-12 col-lg-10">
        <TextEditor />
      </div>
      
      {/* Add Options Field with Button */}
      <div className="col-12 mt-10">
        <div className="d-flex w-100 align-items-center">
          <div className="col-11 col-lg-8 me-4">
            <textarea
              value={newOption}
              placeholder="Enter an option"
              rows={1}
              className="new-option-textarea form-control form-control-solid resize-none overflow-hidden p-4 fs-4 border-0 rounded-1"
              onChange={(e) => setNewOption(e.target.value)}
            ></textarea>
          </div>
          <button
            type="button"
            className="btn btn-sm custom-add-button rounded-circle p-0 align-self-center w-30px h-30px"
            onClick={handleAddOption}
          >
            <span className="svg-icon svg-icon-primary svg-icon-2x">
              <svg
                width="24px"
                height="24px"
                viewBox="0 0 24 24"
                version="1.1"
              >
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
                    transform="translate(12, 12) rotate(-270) translate(-12, -12)"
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
      </div>
      
      {/* List of Options */}
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext
          items={options.map((o) => o.id)}
          strategy={verticalListSortingStrategy}
        >
          <div className="col-12">
            {options.map((option, index) => (
              <SortableOption
                key={option.id}
                option={option}
                index={index}
                single={single}
                answer={answer}
                handleAnswerSelect={handleAnswerSelect}
                handleOptionChange={handleOptionChange}
                handleRemoveOption={handleRemoveOption}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>
      
      {/* Single or Multiple Select Switch */}
      <div className="d-flex align-items-center col-12 mt-8">
        <ToggleSwitch
          id="singleMultipleAnswer"
          disabled={false}
          checked={single}
          onChange={() => {
            const nextSingle = !single;
            setSingle(nextSingle);
            setAnswer(nextSingle ? "" : []);
          }}
        />
        <span className="ms-4 fs-5">
          {single
            ? "Only one option can be selected"
            : "Multiple options can be selected"}
        </span>
      </div>
      
      {/* Feedback */}
      <div className="col-12 mt-8">
        <h3 className="fs-6 fw-normal text-gray-900">Correct Option Feedback</h3>
        <div className="col-lg-8 mb-6">
          <textarea
            value={correctFeedback}
            rows={1}
            placeholder="Type correct feedback"
            className="feedback-textarea form-control form-control-solid fs-4 overflow-hidden resize-none rounded-1 p-4 mb-3 mb-lg-0"
            onChange={(e) => setCorrectFeedback(e.target.value)}
          ></textarea>
        </div>
        
        <h3 className="fs-6 fw-normal text-gray-900">Wrong Option Feedback</h3>
        <div className="col-lg-8">
          <textarea
            value={wrongFeedback}
            rows={1}
            placeholder="Type wrong feedback"
            className="feedback-textarea form-control form-control-solid fs-4 overflow-hidden resize-none rounded-1 p-4 mb-3 mb-lg-0"
            onChange={(e) => setWrongFeedback(e.target.value)}
          ></textarea>
        </div>
      </div>
      
      {/* Score */}
      <div className="col-12 mt-8">
        <h3 className="fs-6 fw-normal text-gray-900">Question Score</h3>
        <div className="col-lg-8">
          <input
            type="number"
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
    </div>
  );
});

QuizMultipleChoice.displayName = "QuizMultipleChoice";
export default QuizMultipleChoice;