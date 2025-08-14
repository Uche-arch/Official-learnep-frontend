import { NextRequest, NextResponse } from "next/server";
import { getAccessFromRefreshSSR } from "@/features/auth/services/authServices";
import { setAccessToken } from "@/features/auth/lib/tokenStore";
import { ROUTES } from "@/lib/constants/routes";

// List of routes that are public and don't require authentication
const publicRoutes = [
  ROUTES.AUTH.SIGNIN,
  ROUTES.ORGANIZATION.CREATE,
];

const DEFAULT_HOST_NAME =
  process.env.NEXT_PUBLIC_HOST_NAME || "localdev.test";

export async function middleware(request: NextRequest) {
  const { pathname, hostname } = request.nextUrl;
  
  // Ensure app subdomain for /organization/create
  if (pathname === ROUTES.ORGANIZATION.CREATE && !hostname.startsWith("app.")) {
    const correctURL = new URL(request.url);
    correctURL.hostname = `app.${DEFAULT_HOST_NAME}`;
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
    
    // Try to get access token from refresh cookie (SSR)
    const access = await getAccessFromRefreshSSR(cookies);
    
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
