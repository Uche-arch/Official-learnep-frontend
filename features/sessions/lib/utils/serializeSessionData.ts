import dayjs from "dayjs";
import { isValidSessionType } from "@/features/sessions/lib/utils/typeGuards";
import { serializeSessionType } from "@/features/sessions/lib/utils/serializeSessionType";
import { Session, SessionData, SessionPayload } from "@/features/sessions/lib/types/sessionTypes";

export function serializeSessionData(data: SessionData): SessionPayload {
  if (!isValidSessionType(data.type)) {
    throw new Error("Invalid or missing session type");
  }
  
  if (!data.groups || data.groups.length === 0) {
    throw new Error("Session must have at least one group");
  }
  
  return {
    title: data.title,
    type: serializeSessionType(data.type), // now string
    description: data.description,
    instructor: data.instructor,
    duration: data.duration,
    capacity: data.capacity,
    color: data.color,
    groups: data.groups, // definitely string[]
    dateTime: dayjs(data.dateTime).toISOString(), // definitely string
    location: data.location,
    linkedTo: data.linkedTo,
    multiSessionName: data.multiSessionName,
  };
}

export function deserializeSessionData(session: Session): SessionData {
  return {
    ...session,
    dateTime: dayjs(session.dateTime), // convert string to Dayjs
  };
}