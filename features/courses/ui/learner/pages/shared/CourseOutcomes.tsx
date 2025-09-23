import { Course } from "@/features/courses/lib/types/courseType";

interface CourseOutcomesProps {
  course: Course;
}

export default function CourseOutcomes({ course }: CourseOutcomesProps) {
  const outcomes = course.outcomes;
  
  return (
    <div className="card mt-6">
      <div className="card-header p-0">
        <div className="d-flex flex-column align-items-start px-8 py-3">
          <span className="fw-semibold fs-3">Outcomes</span>
          <span className="text-muted fw-semibold fs-6">
            {outcomes.length}&nbsp;
            {outcomes.length > 1 ? "outcomes" : "outcome" }
          </span>
        </div>
      </div>
      <div className="card-body px-8 py-6">
        <span className="fs-4">
          At the end of this course, you will be able to:
        </span>
        
        <div className="mt-6">
          <ul className="list-unstyled mb-0">
            {outcomes.map((item, i) => (
              <li key={i} className="d-flex gap-3 align-items-center mb-4">
                <span
                  className="pe-2 rounded-2 w-6px h-4px"
                  style={{ color: "transparent", backgroundColor: "#1B84FF" }}
                >
                    -
                </span>
                <span className="text-gray-500 fs-4">{item.text}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};
