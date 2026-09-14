import { NextRequest, NextResponse } from "next/server";

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (pathname.startsWith("/panel")) {
    const sessionCookie = req.cookies.get("neo_session")?.value;

    if (!sessionCookie) {
      const loginUrl = new URL("/login", req.url);
      return NextResponse.redirect(loginUrl);
    }

    // Cookie present; Server Components/Actions will enforce via requireMember()
    // which re-reads is_active and role from DB on every call.
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/panel/:path*"],
};
