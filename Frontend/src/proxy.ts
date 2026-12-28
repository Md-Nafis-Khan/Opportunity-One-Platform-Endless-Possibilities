import { NextResponse, type NextRequest } from "next/server";

const LEGACY_COOKIES = ["fst_access_token", "fst_refresh_token"];

/**
 * The previous auth implementation stored its token in these cookies. Better
 * Auth uses its own signed session cookies, so clear the legacy values on the
 * next page request.
 */
export function proxy(request: NextRequest) {
  const response = NextResponse.next();

  for (const name of LEGACY_COOKIES) {
    if (request.cookies.has(name)) {
      response.cookies.delete(name);
    }
  }

  return response;
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|auth/).*)"],
};
