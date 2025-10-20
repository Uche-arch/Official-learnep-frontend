export function setStoredTab(key: string, tab: string) {
  sessionStorage.setItem(
    key,
    JSON.stringify({
      tab,
      timestamp: Date.now(),
    })
  );
}
