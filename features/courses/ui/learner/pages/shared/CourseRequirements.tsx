import { Course } from "@/features/courses/lib/types/courseType";

interface CourseRequirementsProps {
  course: Course;
}

export default function CourseRequirements({ course }: CourseRequirementsProps) {
  const requirements = course.requirements;
  
  return (
    <div className="card">
      <div className="card-header p-0">
        <div className="d-flex flex-column align-items-start px-8 py-3">
          <span className="fw-semibold fs-3">Requirements</span>
          <span className="text-muted fw-semibold fs-6">
            {requirements.length}&nbsp;
            {requirements.length > 1 ? "requirements" : "requirement" }
          </span>
        </div>
      </div>
      <div className="card-body px-8 py-6">
        <span className="fs-4">
          To ensure success in this course, please note the following:
        </span>
        
        <div className="mt-6">
          <ul className="list-unstyled mb-0">
            {requirements.map((item, i) => (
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
