import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

export async function middleware(req: NextRequest) {
  const token = req.cookies.get("token")?.value;
  const isDashboard = req.nextUrl.pathname.startsWith("/dashboard");
  const isLoginPage = req.nextUrl.pathname === "/";

  // --- DEBUGGING: WATCH YOUR TERMINAL ---
  // This will print every time you move pages
  if (isLoginPage || isDashboard) {
    //console.log(`\n--- Middleware Run: ${req.nextUrl.pathname} ---`);
    //console.log(`1. Token found in cookie? ${token ? "YES" : "NO"}`);
    
    // Check if Secret Key is loaded
    const secret = process.env.JWT_SECRET;
    //console.log(`2. Secret Key loaded? ${secret ? "YES" : "NO (Check .env!)"}`);
  }
  // --------------------------------------

  const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET || "");

  // SCENARIO A: Login Page (Redirect to Dashboard if logged in)
  if (isLoginPage && token) {
    try {
      await jwtVerify(token, JWT_SECRET);
      console.log("3. Token is Valid -> Redirecting to Dashboard");
      return NextResponse.redirect(new URL("/dashboard", req.url));
    } catch (error) {
      console.log("3. Token Invalid (Ignored on Login Page)");
    }
  }

  // SCENARIO B: Dashboard (Block if not logged in)
  if (isDashboard) {
    if (!token) {
      console.log("3. BLOCKED: No Token");
      return NextResponse.redirect(new URL("/", req.url));
    }

    try {
      await jwtVerify(token, JWT_SECRET);
      console.log("3. ALLOWED: Dashboard Access Granted");
      return NextResponse.next();
    } catch (error) {
      console.log("3. BLOCKED: Token Verification Failed");
      console.error(error); // Print the actual error
      return NextResponse.redirect(new URL("/", req.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/", "/dashboard/:path*"],
};