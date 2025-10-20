const EXPIRY_KEY = "group-space-nav-key";
const EXPIRY_TIME = 60 * 60 * 1000; // 60 mins in ms

export function getStoredNavItem(): string | null {
  const data = sessionStorage.getItem(EXPIRY_KEY);
  if (!data) return null;
  
  try {
    const { value, timestamp } = JSON.parse(data);
    const now = Date.now();
    if (now - timestamp > EXPIRY_TIME) {
      sessionStorage.removeItem(EXPIRY_KEY);
      return null;
    }
    return value;
  } catch {
    return null;
  }
}
