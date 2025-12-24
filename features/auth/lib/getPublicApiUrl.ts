export function getPublicApiUrl(): string {
  const isClient = typeof window !== "undefined";
  const env = isClient ? window.__ENV : process.env;
  
  return env?.NEXT_PUBLIC_API_URL || "localdev.test/api/v1/";
}
