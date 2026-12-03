import { NextResponse, type NextRequest } from "next/server";
import { getAdminPathSettings } from "./lib/admin-path";
import { adminSessionCookieName, getUserIdForSessionToken } from "./lib/admin-session";

function matchesPath(pathname: string, basePath: string) {
  return pathname === basePath || pathname.startsWith(`${basePath}/`);
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (request.headers.get("x-mregyptian-admin-rewrite") === "1") {
    return NextResponse.next();
  }
  if (
    pathname.startsWith("/_next/") ||
    pathname.startsWith("/api/") ||
    pathname.split("/").some((segment) => segment.includes("."))
  ) {
    return NextResponse.next();
  }

  const { path: adminPath } = await getAdminPathSettings();
  const isLegacyAdminPath = matchesPath(pathname, "/admin");
  const isActiveAdminPath = matchesPath(pathname, adminPath);

  if (isLegacyAdminPath && adminPath !== "/admin" && !isActiveAdminPath) {
    const notFoundUrl = request.nextUrl.clone();
    notFoundUrl.pathname = "/__admin-route-not-found";
    notFoundUrl.search = "";
    const rewriteHeaders = new Headers(request.headers);
    rewriteHeaders.set("x-mregyptian-admin-rewrite", "1");
    return NextResponse.rewrite(notFoundUrl, {
      request: { headers: rewriteHeaders },
    });
  }
  if (!isActiveAdminPath) return NextResponse.next();

  const internalUrl = request.nextUrl.clone();
  internalUrl.pathname = `/admin${pathname.slice(adminPath.length)}`;
  const isLoginPath =
    internalUrl.pathname === "/admin/login" || internalUrl.pathname === "/admin/login/";

  if (!isLoginPath) {
    const session = request.cookies.get(adminSessionCookieName)?.value;
    if ((await getUserIdForSessionToken(session)) === null) {
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = `${adminPath}/login`;
      loginUrl.search = "";
      return NextResponse.redirect(loginUrl);
    }
  }

  if (internalUrl.pathname === pathname) return NextResponse.next();
  const rewriteHeaders = new Headers(request.headers);
  rewriteHeaders.set("x-mregyptian-admin-rewrite", "1");
  return NextResponse.rewrite(internalUrl, {
    request: { headers: rewriteHeaders },
  });
}

export const config = {
  matcher: ["/:path*"],
};
