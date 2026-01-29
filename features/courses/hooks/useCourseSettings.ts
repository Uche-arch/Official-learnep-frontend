"use client";

import { useCallback, useState } from "react";
import { Dayjs } from "dayjs";
import { InCourseSettings, IntroVideoSetting } from "@/features/courses/lib/types/courseType";

const defaultCourseSettings: InCourseSettings = {
  introVideo: {
    type: "youtube",
    value: "",
  },
  showInCatalog: true,
  enrollmentRequest: false,
  time: {
    type: "limit",
    days: 30,
  },
  learningPath: "",
  certificateType: "",
};

export default function useInCourseSettings(initial?: Partial<InCourseSettings>) {
  const [settings, setSettings] = useState<InCourseSettings>({
    ...defaultCourseSettings,
    ...initial,
  });
  
  const setIntroVideoType = useCallback((type: "youtube" | "upload") => {
    setSettings((prev) => {
      const newIntroVideo: IntroVideoSetting =
        type === "youtube"
          ? { type: "youtube", value: "" }
          : { type: "upload", value: null };
      
      return {
        ...prev,
        introVideo: newIntroVideo,
      };
    });
  }, []);
  
  const setIntroVideoValue = useCallback(
    (value: string | File) => {
      setSettings((prev) => {
        if (prev.introVideo.type === "youtube" && typeof value === "string") {
          return {
            ...prev,
            introVideo: { ...prev.introVideo, value },
          };
        }
        
        if (prev.introVideo.type === "upload" && value instanceof File) {
          return {
            ...prev,
            introVideo: { ...prev.introVideo, value },
          };
        }
        
        // Invalid case: do not update
        return prev;
      });
    },
    []
  );
  
  const setTimeLimit = useCallback((days: number) => {
    setSettings((prev) => ({
      ...prev,
      time: { type: "limit", days },
    }));
  }, []);
  
  const setTimeFrame = useCallback((startDate: Dayjs, endDate: Dayjs) => {
    setSettings((prev) => ({
      ...prev,
      time: { type: "frame", startDate, endDate },
    }));
  }, []);
  
  const setShowInCatalog = useCallback((enabled: boolean) => {
    setSettings((prev) => ({ ...prev, showInCatalog: enabled }));
  }, []);
  
  const setEnrollmentRequest = useCallback((enabled: boolean) => {
    setSettings((prev) => ({ ...prev, enrollmentRequest: enabled }));
  }, []);
  
  const setLearningPath = useCallback((courseId: string) => {
    setSettings((prev) => ({ ...prev, learningPath: courseId }));
  }, []);
  
  const setCertificateType = useCallback((type: string) => {
    setSettings((prev) => ({ ...prev, certificateType: type }));
  }, []);
  
  return {
    settings,
    setSettings,
    setIntroVideoType,
    setIntroVideoValue,
    setTimeLimit,
    setTimeFrame,
    setShowInCatalog,
    setEnrollmentRequest,
    setLearningPath,
    setCertificateType,
  };
};