// Icons
export const lessonIcons = {
  text: () => <i className="ki-duotone ki-text fs-3 default-icon"/>,
  video: () => <i className="ki-duotone ki-to-right fs-1 default-icon"/>,
  document: () => (
    <i className="ki-duotone ki-slider fs-1 default-icon">
      <span className="path1"></span>
      <span className="path2"></span>
      <span className="path3"></span>
      <span className="path4"></span>
    </i>
  ),
  audio: () => (
    <i className="ki-duotone ki-speaker fs-1 default-icon">
      <span className="path1"></span>
      <span className="path2"></span>
      <span className="path3"></span>
    </i>
  ),
  quiz: () => (
    <i className="ki-duotone ki-question fs-1 default-icon">
      <span className="path1"></span>
        <span className="path2"></span>
      <span className="path3"></span>
    </i>
  ),
  assignment: () => (
    <i className="ki-duotone ki-auto-brightness fs-1 default-icon">
      <span className="path1"></span>
        <span className="path2"></span>
      <span className="path3"></span>
    </i>
  ),
  survey: () => (
    <i className="ki-duotone ki-questionnaire-tablet fs-1 default-icon">
      <span className="path1"></span>
      <span className="path2"></span>
    </i>
  ),
  web: () => <i className="ki-duotone ki-cloud fs-1 default-icon"></i>,
  live: () => (
    <i className="ki-duotone ki-people fs-1 default-icon">
      <span className="path1"></span>
      <span className="path2"></span>
      <span className="path3"></span>
      <span className="path4"></span>
      <span className="path5"></span>
    </i>
  ),
  scorm: () => (
    <i className="ki-duotone ki-abstract-9 fs-1 default-icon">
      <span className="path1"></span>
      <span className="path2"></span>
    </i>
  ),
} as const;

// Union type of lesson keys
export type LessonType = keyof typeof lessonIcons;

// Strongly typed array of lesson types
export const LESSON_TYPES: LessonType[] = Object.keys(lessonIcons) as LessonType[];