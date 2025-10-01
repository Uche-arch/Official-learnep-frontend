import { SessionType } from "@/features/sessions/lib/types/sessionTypes";

export function isValidSessionType(type: unknown): type is SessionType {
  return typeof type === "string" && Object.values(SessionType).includes(type as SessionType);
}