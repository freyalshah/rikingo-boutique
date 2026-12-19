import type { Metadata } from "next";
import { SignInForm } from "@/components/AuthForms";

export const metadata: Metadata = { title: "Sign in · Rikingo Boutique" };

// /sign-in. A Server Component with no request data, so Next.js can build it
// once ahead of time; only the form inside is interactive.
export default function SignInPage() {
  return (
    <section className="mx-auto max-w-md px-4 py-14">
      <h1 className="font-display text-3xl text-brand">Sign in</h1>
      <p className="mt-2 text-muted">Welcome back.</p>
      <SignInForm />
    </section>
  );
}
