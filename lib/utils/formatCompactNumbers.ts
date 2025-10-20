/** Formats numbers: 7400 -> `7.4K`, 12000 -> `12K`, 2400000 -> `2.4M` */
export function formatCompactNumbers(val: number | string): string {
  const n = typeof val === "number" ? val : Number(val);
  if (isNaN(n)) return String(val);
  if (n >= 1_000_000) return `${parseFloat((n / 1_000_000).toFixed(2))}M`;
  if (n >= 1_000) return `${parseFloat((n / 1_000).toFixed(1))}K`;
  return n.toString();
}
