import { cookies } from "next/headers";
import { ACCESS_COOKIE } from "./auth-cookies";

const API_URL = process.env.API_URL ?? "http://localhost:4000";

// The signed-in user, as the API's GET /auth/me returns it.
export type CurrentUser = {
  id: number;
  email: string;
  name: string;
  role: "admin" | "customer";
};

/**
 * Who is signed in, or null. Reads the access cookie and asks the API, which
 * checks the token and loads the user (so a deleted account or changed role
 * shows at once). Server-only: it reads cookies, so call it from Server
 * Components inside a <Suspense> boundary, or from Server Actions.
 */
export async function getCurrentUser(): Promise<CurrentUser | null> {
  const accessToken = (await cookies()).get(ACCESS_COOKIE)?.value;
  if (!accessToken) return null;

  try {
    const res = await fetch(`${API_URL}/auth/me`, {
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: "no-store",
    });
    if (!res.ok) return null;
    return (await res.json()) as CurrentUser;
  } catch {
    return null; // API unreachable: show the page signed out rather than fail
  }
}
