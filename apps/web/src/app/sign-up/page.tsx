import type { Metadata } from "next";
import { SignUpForm } from "@/components/AuthForms";

export const metadata: Metadata = { title: "Create an account · Rikingo Boutique" };

// /sign-up: customer accounts only. Admin accounts are never made here.
export default function SignUpPage() {
  return (
    <section className="mx-auto max-w-md px-4 py-14">
      <h1 className="font-display text-3xl text-brand">Create an account</h1>
      <p className="mt-2 text-muted">Save your details for faster checkout.</p>
      <SignUpForm />
    </section>
  );
}
