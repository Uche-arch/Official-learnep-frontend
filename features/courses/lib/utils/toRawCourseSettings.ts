import {
  CourseSettings,
  RawCourseSettings
} from "@//features/courses/lib/types/courseType";

export function toRawCourseSettings(settings: CourseSettings): RawCourseSettings {
  const { time, introVideo, showInCatalog, enrollmentRequest, learningPath, certificateType } = settings;
  
  // Convert TimeSetting
  const rawTime: RawCourseSettings["time"] =
    time.type === "frame"
      ? {
        type: "frame",
        startDate: time.startDate.toISOString(),
        endDate: time.endDate.toISOString(),
      }
      : time;
  
  // Convert IntroVideo
  const rawIntroVideo: RawCourseSettings["introVideo"] =
    introVideo.type === "upload"
      ? {
        type: "upload",
        value: null, // the actual file will go via FormData
      }
      : {
        type: "youtube",
        value: introVideo.value,
      };
  
  return {
    time: rawTime,
    introVideo: rawIntroVideo,
    showInCatalog,
    enrollmentRequest,
    learningPath,
    certificateType,
  };
}