"use client";

import { useCallback, useState } from "react";
import dayjs, {Dayjs} from "dayjs";
import {
  AssignmentSettings,
  ReplyMethodSetting
} from "@/features/assignments/lib/types/assignmentTypes";

export const defaultAssignmentSettings: AssignmentSettings = {
  completeUnit: "When instructor accepts the answer",
  dueDate: dayjs(),
  duration: "30",
  replyMethod: {
    text: true,
    uploadFile: true,
    recordVideo: true,
    recordAudio: false,
    recordScreen: false,
  },
};

export default function useAssignmentSettings(initial?: Partial<AssignmentSettings>) {
  const [settings, setSettings] = useState<AssignmentSettings>({
    ...defaultAssignmentSettings,
    ...initial,
  });
  
  const setCompleteUnit = useCallback((unit: string) => {
    setSettings((prev) => ({ ...prev, completeUnit: unit }));
  }, []);
  
  const setDueDate = useCallback((date: Dayjs) => {
    setSettings((prev) => ({ ...prev, dueDate: date }));
  }, []);
  
  const setDuration = useCallback((duration: string) => {
    setSettings((prev) => ({ ...prev, duration }));
  }, []);
  
  const setReplyMethodOption = useCallback(
    (key: keyof ReplyMethodSetting, value: boolean) => {
      setSettings((prev) => ({
        ...prev,
        replyMethod: {
          ...prev.replyMethod,
          [key]: value,
        },
      }));
    },
    []
  );
  
  const setReplyMethod = useCallback((replyMethod: Partial<ReplyMethodSetting>) => {
    setSettings((prev) => ({
      ...prev,
      replyMethod: {
        ...prev.replyMethod,
        ...replyMethod,
      },
    }));
  }, []);
  
  return {
    settings,
    setSettings,
    setCompleteUnit,
    setDueDate,
    setDuration,
    setReplyMethodOption,
    setReplyMethod,
  };
};
