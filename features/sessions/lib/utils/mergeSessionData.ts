import dayjs from "dayjs";
import { Session, SessionData } from "@/features/sessions/lib/types/sessionTypes";

export function mergeSessionData(
  base: Session,
  updates: Partial<SessionData>
): SessionData {
  return {
    title: updates.title ?? base.title,
    type: updates.type ?? base.type,
    description: updates.description ?? base.description,
    capacity: updates.capacity ?? base.capacity,
    color: updates.color ?? base.color,
    instructor: updates.instructor ?? base.instructor,
    duration: updates.duration ?? base.duration,
    linkedTo: updates.linkedTo ?? base.linkedTo,
    multiSessionName: updates.multiSessionName ?? base.multiSessionName,
    groups: updates.groups ?? base.groups,
    dateTime: updates.dateTime ?? dayjs(base.dateTime),
  };
}
