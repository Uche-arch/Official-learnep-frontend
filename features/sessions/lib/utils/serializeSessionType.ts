import { SessionType } from "@/features/sessions/lib/types/sessionTypes";

export function serializeSessionType(type: SessionType): string {
  switch (type) {
    case SessionType.OnlineSession:
      return "online_session";
    case SessionType.InPersonSession:
      return "in_person_session";
    case SessionType.OnlineSessionExt:
      return "online_session_ext";
    default:
      throw new Error("Unknown session type");
  }
}

export function deserializeSessionType(type: string): SessionType {
  const typeMap: Record<string, SessionType> = {
    online_session: SessionType.OnlineSession,
    in_person_session: SessionType.InPersonSession,
    online_session_ext: SessionType.OnlineSessionExt,
  };
  
  return typeMap[type]; // returns undefined if not found
}