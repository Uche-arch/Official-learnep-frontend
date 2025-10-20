const EXPIRY_KEY = "group-space-nav-key";

export function setStoredNavItem(value: string) {
  sessionStorage.setItem(
    EXPIRY_KEY,
    JSON.stringify({
      value,
      timestamp: new Date().getTime()
    })
  );
}
