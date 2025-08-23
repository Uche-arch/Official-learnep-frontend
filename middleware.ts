import { NextRequest, NextResponse } from "next/server";
import { ROUTES } from "@/lib/constants/routes";
import { setAccessToken } from "@/features/auth/stores/tokenStore";
import { getBaseApiSSR } from "@/features/auth/lib/getBaseApiSSR";

/**
 * Get a new access token from the refresh cookie (SSR-safe).
 */
async function refreshTokenServiceSSR(cookies: string) {
  const baseApi = await getBaseApiSSR();
  const url = `${baseApi}/token/refresh/`;
  
  const res = await fetch(url, {
    method: "POST",
    headers: { Cookie: cookies },
    credentials: "include",
  });
  
  if (!res.ok) {
    throw new Error("Unable to refresh access token");
  }
  
  const { access } = await res.json();
  return access;
}

// List of routes that are public and don't require authentication
const publicRoutes = [
  ROUTES.AUTH.SIGNIN,
  ROUTES.AUTH.FORGOT_PASSWORD,
  ROUTES.ORGANIZATION.CREATE,
];

const DEFAULT_HOST_NAME =
  process.env.NEXT_PUBLIC_HOST_NAME || "localdev.test";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  
  // Ensure app subdomain for /organization/create
  const canonicalHost = `app.${DEFAULT_HOST_NAME}`;
  const requestedHost = request.headers.get("host");
  
  if (pathname === ROUTES.ORGANIZATION.CREATE && requestedHost !== canonicalHost) {
    const correctURL = new URL(request.url);
    
    correctURL.hostname = canonicalHost;
    correctURL.port = ""; // remove any port
    
    return NextResponse.redirect(correctURL);
  }
  
  // Skip static files and public routes
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    pathname.startsWith("/public") ||
    publicRoutes.includes(pathname)
  ) {
    return NextResponse.next();
  }
  
  try {
    // Get cookies from request
    const cookies = request.headers.get("cookie") || "";
    
    // Refresh access token
    const access = await refreshTokenServiceSSR(cookies);
    
    // Store token in in-memory store
    setAccessToken(access);
    
    // Pass token to a client for hydration if needed
    const res = NextResponse.next();
    res.headers.set("x-initial-access", access);
    return res;
  } catch {
    // If refresh fails, redirect to log in
    return NextResponse.redirect(new URL(ROUTES.AUTH.SIGNIN, request.url));
  }
}

export const config = {
  matcher: [
    // Run middleware on all routes starting with "/" except static files and API
    "/((?!_next/static|_next/image|favicon.ico|api).*)",
  ],
};
