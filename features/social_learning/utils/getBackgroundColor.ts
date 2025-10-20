const backgroundOptions = [
  "#EEE5FF",
  "rgba(225, 240, 255, 0.8)",
  "rgba(255, 244, 222, 0.85)",
];

// Create a numeric hash from a string
function hashString(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  return Math.abs(hash);
}

export function getBackgroundColorForSession(id: string) {
  const index = hashString(id) % backgroundOptions.length;
  return backgroundOptions[index];
}
