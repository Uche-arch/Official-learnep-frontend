import { create } from "zustand";
import { Session } from "@/features/sessions/lib/types/sessionTypes";

// Define the shape of the state and actions
interface SessionStore {
  sessions: Map<string, Session>;
  
  // Actions for the Session
  addSession: (newSession: Session) => void;
  updateSession: (sessionId: string, updatedSession: Partial<Session>) => void;
  removeSession: (sessionId: string) => void;
  createOrUpdateSession: (session: Session) => void;
  createOrUpdateSessions: (sessions: Session[]) => void;
  getSessionById: (sessionId: string) => Session | undefined;
  loadAllSessions: () => Session[];
}

// Create a session store
export const useSessionStore = create<SessionStore>((set, get) => ({
  sessions: new Map<string, Session>(),
  
  // Adding a new session
  addSession: (newSession) =>
    set((state) => {
      const updated = new Map(state.sessions);
      updated.set(newSession.id, newSession);
      return { sessions: updated };
    }),
  
  // Update a session
  updateSession: (sessionId, updatedSession) =>
    set((state) => {
      const updated = new Map(state.sessions);
      const existing = updated.get(sessionId);
      if (existing) {
        updated.set(sessionId, { ...existing, ...updatedSession });
      }
      return { sessions: updated };
    }),
  
  // Delete a session
  removeSession: (sessionId) =>
    set((state) => {
      const updated = new Map(state.sessions);
      updated.delete(sessionId);
      return { sessions: updated };
    }),
  
  // Create or update one session
  createOrUpdateSession: (session) =>
    set((state) => {
      const updated = new Map(state.sessions);
      const existing = updated.get(session.id) ?? {};
      updated.set(session.id, { ...existing, ...session });
      return { sessions: updated };
    }),
  
  // Create or update sessions
  createOrUpdateSessions: (sessions) =>
    set((state) => {
      const updated = new Map(state.sessions);
      sessions.forEach((session) => {
        const existing = updated.get(session.id) ?? {};
        updated.set(session.id, { ...existing, ...session });
      });
      return { sessions: updated };
    }),
  
  // Get one session by ID
  getSessionById: (sessionId) => {
    return get().sessions.get(sessionId);
  },
  
  // Get all sessions
  loadAllSessions: () => {
    return Array.from(get().sessions.values());
  },
}));