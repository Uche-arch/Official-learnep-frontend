import dayjs from "dayjs";
import {
  RawCourseSettings,
  CourseSettings,
  IntroVideoSetting,
  RawIntroVideoSetting,
  TimeSetting,
  RawTimeSetting,
} from "@/features/courses/lib/types/courseType";

// Type guards
function isRawFrame(time: RawTimeSetting | undefined): time is { type: "frame"; startDate: string; endDate: string } {
  return time?.type === "frame";
}

function isRawLimit(time: RawTimeSetting | undefined): time is { type: "limit"; days: number } {
  return time?.type === "limit";
}

function isRawYoutube(video: RawIntroVideoSetting | undefined): video is { type: "youtube"; value: string } {
  return video?.type === "youtube";
}

function isRawUpload(video: RawIntroVideoSetting | undefined): video is { type: "upload"; value: null } {
  return video?.type === "upload" && video.value === null;
}

// Main converter
export const fromRawCourseSettings = (raw?: RawCourseSettings): CourseSettings => {
  let introVideo: IntroVideoSetting = { type: "youtube", value: "" };
  
  if (isRawYoutube(raw?.introVideo)) {
    introVideo = { type: "youtube", value: raw.introVideo.value };
  } else if (isRawUpload(raw?.introVideo)) {
    introVideo = { type: "upload", value: null };
  }
  
  let time: TimeSetting = { type: "limit", days: 30 };
  if (isRawFrame(raw?.time)) {
    time = {
      type: "frame",
      startDate: dayjs(raw.time.startDate),
      endDate: dayjs(raw.time.endDate),
    };
  } else if (isRawLimit(raw?.time)) {
    time = {
      type: "limit",
      days: raw.time.days,
    };
  }
  
  return {
    introVideo,
    time,
    showInCatalog: raw?.showInCatalog ?? true,
    enrollmentRequest: raw?.enrollmentRequest ?? false,
    learningPath: raw?.learningPath ?? "",
    certificateType: raw?.certificateType ?? "",
  };
};