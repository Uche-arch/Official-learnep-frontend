import { NextRequest, NextResponse } from "next/server";
import { jwtDecode } from "jwt-decode";
import { ROUTES } from "@/lib/constants/routes";

type RefreshPayload = { exp: number; user_id: string; role: string };

function decodeToken(token: string) {
  try {
    return jwtDecode<RefreshPayload>(token);
  } catch {
    return null;
  }
}

// List of public routes that don't require authentication
const publicRoutes = [
  ROUTES.AUTH.SIGNIN,
  ROUTES.AUTH.FORGOT_PASSWORD,
  ROUTES.ORGANIZATION.CREATE,
];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const refreshToken = request.cookies.get("refresh")?.value;
  const cookieTheme = request.cookies.get("theme")?.value;
  
  const url = request.nextUrl.clone()
  const host = request.headers.get('host') || ''
  const hostName = process.env.NEXT_PUBLIC_HOST_NAME || 'localdev.test'
  
  // Ensure proper subdomain for creating an organization
  if (url.pathname === '/organization/create') {
    // If the host doesn't start with app.
    if (!host.startsWith('app.')) {
      return NextResponse.redirect(`https://app.${hostName}/organization/create`)
    }
  }
  
  // If the user is authenticated
  if (refreshToken) {
    const decoded = decodeToken(refreshToken);
    
    // If the token is invalid or expired, clear the cookie and redirect to sign in.
    if (!decoded || decoded.exp * 1000 < Date.now()) {
      const response = NextResponse.redirect(new URL(ROUTES.AUTH.SIGNIN, request.url));
      response.cookies.delete("refresh");
      return response;
    }
    
    // If the user is authenticated and on a public route, redirect to the dashboard.
    // This prevents a logged-in user from accessing sign-in or other public pages.
    if (publicRoutes.includes(pathname)) {
      return NextResponse.redirect(new URL(ROUTES.DASHBOARD.HOME, request.url));
    }
    
    // Allow the request to proceed if authenticated and not on a public route.
    return NextResponse.next();
  }
  
  // If the user is not authenticated
  // If the requested path is not a public route, redirect to sign in.
  if (!publicRoutes.includes(pathname)) {
    return NextResponse.redirect(new URL(ROUTES.AUTH.SIGNIN, request.url));
  }
  
  // If the theme is already set, do nothing
  if (cookieTheme === "light" || cookieTheme === "dark") {
    return NextResponse.next();
  }
  
  // Otherwise, check system preference via user-agent hints
  const prefersDark = request.headers.get("sec-ch-prefers-color-scheme") === "dark";
  const resolvedTheme = prefersDark ? "dark" : "light";
  
  const response = NextResponse.next();
  response.cookies.set("theme", resolvedTheme, {
    path: "/",
    maxAge: 60 * 60 * 24 * 365 // 1 year
  });
  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|api).*)?",
  ],
};