const EXPIRY_MINUTES = 30;

export function getStoredTab (key: string) {
  const stored = sessionStorage.getItem(key);
  if (!stored) return null;
  
  try {
    const parsed = JSON.parse(stored);
    const now = Date.now();
    if (now - parsed.timestamp < EXPIRY_MINUTES * 60 * 1000) {
      return parsed.tab;
    }
  } catch {
    return null;
  }
}
