const DEFAULT_HOST = process.env.NEXT_PUBLIC_API_URL || "localdev.test/api/v1/";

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
 * Build base URL dynamically
 * @param currentHostname - Usually window.location.hostname
 * @param defaultSubdomain - The fallback prefix (e.g., 'app')
 * @param runtimeApiHost - The live value from Docker (e.g., window.__ENV.NEXT_PUBLIC_API_URL)
 */
export function buildBaseUrl(
  currentHostname: string,
  defaultSubdomain = "app",
  runtimeApiHost?: string
): string {
  const subdomain = getSubdomainFromHost(currentHostname) || defaultSubdomain;
  
  // Use the runtime host if provided, otherwise fallback to the build-time constant
  const activeHost = runtimeApiHost || DEFAULT_HOST;
  
  // Normalize and strip protocol so we don't end up with https://https://
  const cleanBaseHost = normalizeBaseUrl(activeHost).replace(/^https?:\/\//, "");
  
  // Logic to prevent "app.app.domain.com"
  const finalHost = cleanBaseHost.startsWith(`${subdomain}.`)
    ? cleanBaseHost
    : `${subdomain}.${cleanBaseHost}`;
  
  return `https://${finalHost}`;
}
