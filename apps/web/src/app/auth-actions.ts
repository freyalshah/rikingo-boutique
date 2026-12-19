"use server";

// Server Actions for the sign-in and sign-up forms. "use server" makes every
// export here a function the browser can call by submitting a form, but the
// code itself only ever runs on the Next.js server: that is where the API is
// called and the tokens are put into cookies, so the browser never sees them.

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  ACCESS_COOKIE,
  REFRESH_COOKIE,
  writeTokenCookies,
  type TokenPair,
} from "@/lib/auth-cookies";

const API_URL = process.env.API_URL ?? "http://localhost:4000";

// What the form shows after a failed attempt. `email` and `name` are sent
// back so the form can keep what was typed (React clears fields after an action).
export type AuthFormState = {
  error?: string;
  email?: string;
  name?: string;
};

/** Signs in an existing customer or admin. */
export async function signIn(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");

  const result = await callAuthApi("/auth/sign-in", { email, password });
  if (!result.ok) {
    return {
      email,
      error:
        result.status === 401
          ? "That email and password don't match an account."
          : result.status === 400
            ? "Please enter your email and password."
            : SERVER_ERROR,
    };
  }

  await saveTokens(result.tokens);
  redirect("/");
}

/** Creates a customer account and signs it in. */
export async function signUp(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const name = String(formData.get("name") ?? "");
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");

  const result = await callAuthApi("/auth/sign-up", { name, email, password });
  if (!result.ok) {
    return {
      name,
      email,
      error:
        result.status === 409
          ? "An account with this email already exists. Try signing in instead."
          : result.status === 400
            ? "Please check your details: a valid email and a password of at least 8 characters."
            : SERVER_ERROR,
    };
  }

  await saveTokens(result.tokens);
  redirect("/");
}

/** Signs this device out: the API cancels its refresh token, the cookies go. */
export async function signOut(): Promise<void> {
  const cookieStore = await cookies();
  const refreshToken = cookieStore.get(REFRESH_COOKIE)?.value;
  if (refreshToken) {
    try {
      await fetch(`${API_URL}/auth/sign-out`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refreshToken }),
        cache: "no-store",
      });
    } catch {
      // API unreachable: still remove the cookies, so this browser is signed out.
    }
  }
  cookieStore.delete(ACCESS_COOKIE);
  cookieStore.delete(REFRESH_COOKIE);
  redirect("/");
}

const SERVER_ERROR = "Something went wrong on our side. Please try again in a moment.";

/** POSTs to the API's auth routes. Never throws: a network failure is status 0. */
async function callAuthApi(
  path: string,
  body: Record<string, string>,
): Promise<{ ok: true; tokens: TokenPair } | { ok: false; status: number }> {
  try {
    const res = await fetch(`${API_URL}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      cache: "no-store",
    });
    if (!res.ok) return { ok: false, status: res.status };
    return { ok: true, tokens: (await res.json()) as TokenPair };
  } catch {
    return { ok: false, status: 0 };
  }
}

/** Saves the tokens in HttpOnly cookies (see writeTokenCookies). */
async function saveTokens(tokens: TokenPair) {
  writeTokenCookies(await cookies(), tokens);
}
