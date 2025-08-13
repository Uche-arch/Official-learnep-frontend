import { buildBaseUrl, normalizeBaseUrl } from "@/features/auth/lib/baseApiUtils";

const DEFAULT_HOST = process.env.NEXT_PUBLIC_API_URL || "localdev.test:8000/api/v1/";
const MOCK_URL = process.env.NEXT_PUBLIC_API_MOCK_URL || "";
const DEFAULT_SUBDOMAIN = "app";

export function getBaseApiCSR(): string {
  if (process.env.NEXT_PUBLIC_API_MOCK === "true") {
    return normalizeBaseUrl(MOCK_URL);
  }
  
  if (typeof window === "undefined") {
    return normalizeBaseUrl(DEFAULT_HOST);
  }

  const { hostname } = window.location;
  return buildBaseUrl(hostname, DEFAULT_SUBDOMAIN);
}
