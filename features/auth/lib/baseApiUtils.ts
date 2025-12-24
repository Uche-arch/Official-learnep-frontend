/**
 * Extract subdomain from a hostname
 */
export function getSubdomainFromHost(hostname: string): string {
  const parts = hostname.split(".");
  
  if (hostname.includes("localhost") || parts.length === 1) {
    // Local dev or no subdomain, use default "app"
    return "app";
  }
  
  if (parts.length > 2) {
    return parts[0]; // existing subdomain
  }
  
  // hostname like "learnep.com", default subdomain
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
 * @param runtimeApiUrl - The live value (e.g., window.__ENV.NEXT_PUBLIC_API_URL)
 */
export function buildBaseUrl(
  currentHostname: string,
  defaultSubdomain = "app",
  runtimeApiUrl: string
): string {
  // Get subdomain
  const subdomain = getSubdomainFromHost(currentHostname) || defaultSubdomain;
  
  // Normalize and strip protocol so we don't end up with https://https://
  const cleanBaseHost = normalizeBaseUrl(runtimeApiUrl).replace(/^https?:\/\//, "");
  
  // Logic to prevent "app.app.domain.com"
  const finalHost = cleanBaseHost.startsWith(`${subdomain}.`)
    ? cleanBaseHost
    : `${subdomain}.${cleanBaseHost}`;
  
  return `https://${finalHost}`;
}
