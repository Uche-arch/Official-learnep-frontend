const DEFAULT_HOST = process.env.NEXT_PUBLIC_API_URL || "localdev.test:8000/api/v1/";

/**
 * Extract subdomain from a hostname
 */
export function getSubdomainFromHost(hostname: string): string {
  const parts = hostname.split(".");
  
  if (hostname.includes("localhost") || parts.length === 1) {
    // Local dev or no subdomain → use default "app"
    return "app";
  }
  
  if (parts.length > 2) {
    return parts[0]; // existing subdomain
  }
  
  // hostname like "localdev.test" → default subdomain
  return "app";
}

/**
 * Normalize and ensure protocol and trailing slash consistency
 */
export function normalizeBaseUrl(url: string): string {
  if (!/^https?:\/\//i.test(url)) {
    url = `https://${url}`;
  }
  
  return url.replace(/\/+$/, "");
}

/**
 * Build base URL from given protocol and host string
 */
export function buildBaseUrl(host: string, defaultSubdomain = "app"): string {
  const subdomain = getSubdomainFromHost(host) || defaultSubdomain;
  
  // Strip existing protocol from DEFAULT_HOST
  const baseHost = normalizeBaseUrl(DEFAULT_HOST).replace(/^https?:\/\//, "");
  
  // Only prepend subdomain if missing
  const finalHost = baseHost.startsWith(subdomain + ".")
    ? baseHost
    : `${subdomain}.${baseHost}`;
  
  return `https://${finalHost}`; // always https
}
