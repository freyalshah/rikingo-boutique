import { NextResponse, type NextRequest } from "next/server";
import {
  ACCESS_COOKIE,
  REFRESH_COOKIE,
  writeTokenCookies,
  type TokenPair,
} from "@/lib/auth-cookies";

// Proxy runs on the Next.js server before every matched request is rendered.
// Its one job here: when the 15-minute access cookie has run out but the
// refresh cookie is still there, swap the refresh token for a new pair.
// It has to happen here because pages and layouts may read cookies but
// never set them; a proxy can set them on the response.

const API_URL = process.env.API_URL ?? "http://localhost:4000";

// Refresh tokens are single use, and using one twice signs the device out
// (the API treats it as theft). If a page and its parallel requests all
// arrive with the same expired cookie, they share one refresh call here
// instead of each spending the token. Best effort: it only covers requests
// handled by this one server process.
const inFlight = new Map<string, Promise<RefreshResult>>();

type RefreshResult = { tokens: TokenPair } | { rejected: true } | { unreachable: true };

export async function proxy(request: NextRequest) {
  const refreshToken = request.cookies.get(REFRESH_COOKIE)?.value;
  if (request.cookies.has(ACCESS_COOKIE) || !refreshToken || isPrefetch(request)) {
    return NextResponse.next();
  }

  const result = await refreshOnce(refreshToken);

  // API down: change nothing, the page renders signed out this time and the
  // next request tries again.
  if ("unreachable" in result) return NextResponse.next();

  if ("rejected" in result) {
    // Expired, cancelled or reused: this device is signed out for good.
    request.cookies.delete(REFRESH_COOKIE);
    const response = NextResponse.next({ request: { headers: request.headers } });
    response.cookies.delete(REFRESH_COOKIE);
    return response;
  }

  // Two places get the new tokens: the request, so the page rendering right
  // now sees them, and the response, so the browser keeps them.
  request.cookies.set(ACCESS_COOKIE, result.tokens.accessToken);
  request.cookies.set(REFRESH_COOKIE, result.tokens.refreshToken);
  const response = NextResponse.next({ request: { headers: request.headers } });
  writeTokenCookies(response.cookies, result.tokens);
  return response;
}

function refreshOnce(refreshToken: string): Promise<RefreshResult> {
  let pending = inFlight.get(refreshToken);
  if (!pending) {
    pending = callRefresh(refreshToken).finally(() => {
      // Keep the answer a few seconds for requests that arrive just after.
      setTimeout(() => inFlight.delete(refreshToken), 10_000);
    });
    inFlight.set(refreshToken, pending);
  }
  return pending;
}

async function callRefresh(refreshToken: string): Promise<RefreshResult> {
  try {
    const res = await fetch(`${API_URL}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken }),
      cache: "no-store",
    });
    if (res.status === 401 || res.status === 400) return { rejected: true };
    if (!res.ok) return { unreachable: true };
    return { tokens: (await res.json()) as TokenPair };
  } catch {
    return { unreachable: true };
  }
}

// Link prefetches run ahead of a click; they shouldn't spend a refresh token.
function isPrefetch(request: NextRequest) {
  const h = request.headers;
  return (
    h.get("next-router-prefetch") === "1" ||
    h.get("purpose") === "prefetch" ||
    (h.get("sec-purpose") ?? "").includes("prefetch")
  );
}

export const config = {
  // Pages only: skip Next.js's own files, product photos and anything with a
  // file extension (icon.svg, robots.txt...).
  matcher: ["/((?!_next/static|_next/image|product-images|.*\\..*).*)"],
};
