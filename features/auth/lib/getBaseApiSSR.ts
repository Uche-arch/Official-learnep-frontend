import { headers } from "next/headers";
import { normalizeBaseUrl } from "./baseApiUtils";

const API_BASE_URL = process.env.API_BASE_URL;
const MOCK_API_URL = process.env.NEXT_PUBLIC_API_MOCK_URL;
const IS_DEV = process.env.NODE_ENV === 'development';

export async function getBaseApiSSR(): Promise<string> {
  if (process.env.NEXT_PUBLIC_API_MOCK === "true") {
    if (!MOCK_API_URL) throw new Error("NEXT_PUBLIC_API_MOCK_URL is not defined in mock mode.");
    return normalizeBaseUrl(MOCK_API_URL);
  }
  
  const hostHeader = (await headers()).get("host") ?? '';
  
  const subdomain = hostHeader.split('.')[0];
  const protocol = IS_DEV ? "http" : "https";
  
  if (!API_BASE_URL) throw new Error("API_BASE_URL is not defined.");
  
  if (hostHeader) {
    return `${protocol}://${subdomain}.${API_BASE_URL}`;
  }
  
  return `${protocol}://${subdomain}.${API_BASE_URL}`;
}