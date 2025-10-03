import { LikertQuestion } from "@/features/surveys/lib/types/surveyTypes";
import LikertScaleDisplay from "@/features/surveys/ui/renderers/LikertScaleDisplay";

interface LikertRendererProps {
  likert: LikertQuestion[];
}

export default function LikerRenderer({ likert }: LikertRendererProps) {
  return (
    <>
      {likert.map((likertGroup) => (
        <div key={likertGroup.id}>
          {likertGroup.items.map((item, index) => (
            <div key={item.id} className={index !== likertGroup.items.length - 1 ? "mb-4" : ""}>
              <p className="fs-4 fw-normal">{item.question}</p>
              <LikertScaleDisplay
                type={item.type}
                selectedValue={item.selectedValue}
                groupId={likertGroup.id}
              />
            </div>
          ))}
        </div>
      ))}
    </>
  );
};
