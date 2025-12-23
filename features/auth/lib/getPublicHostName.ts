export function getPublicHostName(): string {
  const isClient = typeof window !== "undefined";
  const env = isClient ? window.__ENV : process.env;
  
  return env?.NEXT_PUBLIC_HOST_NAME || "localdev.test";
}
