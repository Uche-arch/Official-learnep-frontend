import { buildBaseUrl, normalizeBaseUrl } from "@/features/auth/lib/baseApiUtils";

interface RuntimeEnv {
  NEXT_PUBLIC_API_URL?: string;
  NEXT_PUBLIC_HOST_NAME?: string;
  NEXT_PUBLIC_API_MOCK?: string;
  NEXT_PUBLIC_API_MOCK_URL?: string;
}

declare global {
  interface Window {
    __ENV?: RuntimeEnv;
  }
}

export function getBaseApiCSR(): string {
  const isClient = typeof window !== "undefined";
  const hostname = isClient ? window.location.hostname : "localhost";
  
  // Get the environment variable
  const env = isClient ? window.__ENV : process.env;
  
  // Handle Mocking
  if (env?.NEXT_PUBLIC_API_MOCK === "true") {
    return normalizeBaseUrl(env.NEXT_PUBLIC_API_MOCK_URL || "");
  }
  
  const apiUrl = env?.NEXT_PUBLIC_API_URL || "localdev.test/api/v1/";
  return buildBaseUrl(hostname, "app", apiUrl);
}
