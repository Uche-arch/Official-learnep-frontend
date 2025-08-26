import { NextRequest, NextResponse } from "next/server";
import { ROUTES } from "@/lib/constants/routes";
import { jwtDecode } from "jwt-decode";

type RefreshPayload = { exp: number; user_id: string; role: string };

function decodeToken(token: string) {
  try {
    return jwtDecode<RefreshPayload>(token);
  } catch {
    return null;
  }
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
  
  // 1. Read refresh token cookie
  const refreshToken = request.cookies.get("refresh")?.value;
  if (!refreshToken) {
    return NextResponse.redirect(new URL(ROUTES.AUTH.SIGNIN, request.url));
  }
  
  // 2. Decode + check expiration
  const decoded = decodeToken(refreshToken);
  if (!decoded || decoded.exp * 1000 < Date.now()) {
    return NextResponse.redirect(new URL(ROUTES.AUTH.SIGNIN, request.url));
  }
  
  // 3. Redirect to Dashboard
  return NextResponse.next();
}

export const config = {
  matcher: [
    // Run middleware on all routes starting with "/" except static files and API
    "/((?!_next/static|_next/image|favicon.ico|api).*)",
  ],
};
