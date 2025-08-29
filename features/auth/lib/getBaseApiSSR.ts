/**
 * Returns the correct base URL for API calls based on the environment.
 * It prioritizes a mock API for local development and uses a private
 * production URL for server-side code.
 *
 * @returns The base URL string.
 * @throws Error if the required environment variables are not set.
 */
export function getBaseApiSSR(): string {
  if (process.env.NEXT_PUBLIC_API_MOCK === "true") {
    if (!process.env.NEXT_PUBLIC_API_MOCK_URL) {
      throw new Error("NEXT_PUBLIC_API_MOCK_URL is not defined.");
    }
    return process.env.NEXT_PUBLIC_API_MOCK_URL;
  }
  
  if (!process.env.NEXT_PUBLIC_API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL is not defined.");
  }
  return process.env.NEXT_PUBLIC_API_URL;
}
