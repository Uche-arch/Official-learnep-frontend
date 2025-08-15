let signedViewAsRole: string | null = null;

// Key used in sessionStorage
const VIEW_AS_STORAGE_KEY = "viewAsRoleSigned";

export function setSignedViewAsRole(signedValue: string) {
  signedViewAsRole = signedValue;
  sessionStorage.setItem(VIEW_AS_STORAGE_KEY, signedValue);
}

export function getSignedViewAsRole(): string | null {
  if (signedViewAsRole) return signedViewAsRole;
  const stored = sessionStorage.getItem(VIEW_AS_STORAGE_KEY);
  if (stored) {
    signedViewAsRole = stored;
  }
  return signedViewAsRole;
}

export function clearSignedViewAsRole() {
  signedViewAsRole = null;
  sessionStorage.removeItem(VIEW_AS_STORAGE_KEY);
}
