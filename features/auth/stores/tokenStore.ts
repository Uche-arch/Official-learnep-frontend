import Cookies from 'js-cookie';

/**
 * In-memory storage for the access token (never stored in localStorage or cookies).
 */
let accessToken: string | undefined = undefined;

/**
 * Set access token in memory (called after SSR or login).
 */
export function setAccessToken(token: string | undefined) {
  accessToken = token;
}

/**
 * Get access token in memory
 */
export function getAccessToken() {
  return accessToken;
}

/**
 * Clear access token from memory (called on logout).
 */
export function clearAccessToken() {
  accessToken = undefined;
}

/**
 * Get access token from cookie.
 */
export function getCookieAccessToken(): string | undefined {
  return Cookies.get('access');
}