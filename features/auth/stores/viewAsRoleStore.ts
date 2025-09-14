import { jwtDecode } from "jwt-decode";

// Key used in sessionStorage
const VIEW_AS_STORAGE_KEY = "viewAsRole";
const VIEW_AS_TOKEN_KEY = "viewAsToken";

type ViewAsPayload = {
  user_id: number;
  role: string;
  allowed_roles: string[];
  exp: number;
};

export function setSignedViewAsToken(token: string) {
  sessionStorage.setItem(VIEW_AS_TOKEN_KEY, token);
}

export function setSessionViewAsRole(role: string) {
  sessionStorage.setItem(VIEW_AS_STORAGE_KEY, role);
}

export function clearSessionViewAsRole() {
  sessionStorage.removeItem(VIEW_AS_TOKEN_KEY);
  sessionStorage.removeItem(VIEW_AS_STORAGE_KEY);
}

/**
 * Safely decode and validate the view-as token
 */
function getValidPayload(): ViewAsPayload | null {
  const token = sessionStorage.getItem(VIEW_AS_TOKEN_KEY);
  if (!token) return null;
  
  try {
    return jwtDecode<ViewAsPayload>(token);
  } catch (err) {
    console.error("Failed to decode view-as token:", err);
    return null;
  }
}

/**
 * Get the current effective role:
 * - If stored role is valid and in allowed_roles → return it
 * - Else → fallback to real_role
 */
export function getEffectiveViewAsRole(): string | null {
  const payload = getValidPayload();
  if (!payload) return null;
  
  const storedRole = sessionStorage.getItem(VIEW_AS_STORAGE_KEY);
  
  if (storedRole && payload.allowed_roles.includes(storedRole)) {
    return storedRole;
  }
  
  // fallback to the true role
  return payload.role;
}
