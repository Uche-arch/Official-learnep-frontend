import { headers } from "next/headers";
import { normalizeBaseUrl } from "@/features/auth/lib/baseApiUtils";

const DEFAULT_HOST =
  process.env.NEXT_PUBLIC_API_URL || "localdev.test:8000/api/v1/";
const DEFAULT_SUBDOMAIN = "app";

export async function getBaseApiSSR(): Promise<string> {
  try {
    // This will only exist in an actual request context
    const hds = await headers();
    const host = hds?.get("host");
    
    // Use env if in mock mode
    if (process.env.NEXT_PUBLIC_API_MOCK === "true") {
      // Return the mock URL exactly as in env (no guessing or stripping protocol)
      return normalizeBaseUrl(process.env.NEXT_PUBLIC_API_MOCK_URL || "");
    }
    
    // If we have host from headers (true SSR request), build from it
    if (host) {
      const baseHost = normalizeBaseUrl(host);
      return `https://${DEFAULT_SUBDOMAIN}.${baseHost.replace(
        /^https?:\/\//,
        ""
      )}`;
    }
    
    // Fallback for build time or CSR
    return normalizeBaseUrl(DEFAULT_HOST);
  } catch {
    // Any error → fallback to env value
    return normalizeBaseUrl(DEFAULT_HOST);
  }
}
