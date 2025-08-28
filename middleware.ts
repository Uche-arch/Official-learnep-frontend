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
  console.log("refresh token", refreshToken);
  
  // 1. If the user is authenticated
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
  
  // 2. If the user is not authenticated
  // If the requested path is not a public route, redirect to sign in.
  if (!publicRoutes.includes(pathname)) {
    return NextResponse.redirect(new URL(ROUTES.AUTH.SIGNIN, request.url));
  }
  
  // Allow access to public routes for unauthenticated users.
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|api).*)?",
  ],
};