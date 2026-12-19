// The HttpOnly cookies that hold the API's tokens, and how they are written.
// Kept out of auth-actions.ts because a "use server" file may only export
// async functions; proxy.ts and the sign-in actions both use this.

export const ACCESS_COOKIE = "rk_access";
export const REFRESH_COOKIE = "rk_refresh";

const REFRESH_MAX_AGE = 30 * 24 * 60 * 60; // 30 days, the API's refresh-token lifetime
// Drop the access cookie a little before the token itself expires, so a
// page never sends the API a token that runs out mid-request. When the
// cookie is gone, proxy.ts swaps the refresh token for a new pair.
const ACCESS_MARGIN = 30;

export type TokenPair = { accessToken: string; expiresIn: number; refreshToken: string };

// Matches both `(await cookies())` in Server Actions and `response.cookies`
// in proxy.ts: each has a set(name, value, options).
type CookieWriter = {
  set(
    name: string,
    value: string,
    options: { httpOnly: boolean; secure: boolean; sameSite: "lax"; path: string; maxAge: number },
  ): unknown;
};

/**
 * HttpOnly: the browser sends them back on every request, but its JavaScript
 * can't read them, so an injected script can't steal them. Only server code
 * reads them and calls the API with "Authorization: Bearer <access token>".
 */
export function writeTokenCookies(store: CookieWriter, tokens: TokenPair) {
  const options = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production", // HTTPS only once deployed
    sameSite: "lax" as const, // not sent along with requests started by other sites
    path: "/",
  };
  store.set(ACCESS_COOKIE, tokens.accessToken, {
    ...options,
    maxAge: Math.max(tokens.expiresIn - ACCESS_MARGIN, 1),
  });
  store.set(REFRESH_COOKIE, tokens.refreshToken, { ...options, maxAge: REFRESH_MAX_AGE });
}
