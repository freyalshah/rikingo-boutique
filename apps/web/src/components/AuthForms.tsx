"use client";

// Client Components: they run in the browser so the form can show the
// "Signing in…" state and the error message without a full page reload.
// The actual work happens in the Server Actions they submit to.

import Link from "next/link";
import { useActionState, type ComponentProps } from "react";
import { signIn, signUp, type AuthFormState } from "@/app/auth-actions";

export function SignInForm() {
  // useActionState wires the form to the Server Action: `formAction` goes on
  // <form action>, `state` is whatever the action last returned, and
  // `pending` is true while it runs.
  const [state, formAction, pending] = useActionState(signIn, {} as AuthFormState);

  return (
    <form action={formAction} className="mt-8 space-y-5">
      <Field label="Email" name="email" type="email" autoComplete="email" defaultValue={state.email} />
      <Field label="Password" name="password" type="password" autoComplete="current-password" />
      <FormError message={state.error} />
      <SubmitButton pending={pending} idle="Sign in" busy="Signing in…" />
      <p className="text-center text-sm text-muted">
        New here?{" "}
        <Link href="/sign-up" className="font-medium text-brand underline">
          Create an account
        </Link>
      </p>
    </form>
  );
}

export function SignUpForm() {
  const [state, formAction, pending] = useActionState(signUp, {} as AuthFormState);

  return (
    <form action={formAction} className="mt-8 space-y-5">
      <Field label="Name" name="name" autoComplete="name" maxLength={100} defaultValue={state.name} />
      <Field label="Email" name="email" type="email" autoComplete="email" defaultValue={state.email} />
      <Field
        label="Password"
        name="password"
        type="password"
        autoComplete="new-password"
        minLength={8}
        hint="At least 8 characters."
      />
      <FormError message={state.error} />
      <SubmitButton pending={pending} idle="Create account" busy="Creating your account…" />
      <p className="text-center text-sm text-muted">
        Already have an account?{" "}
        <Link href="/sign-in" className="font-medium text-brand underline">
          Sign in
        </Link>
      </p>
    </form>
  );
}

// The browser checks `required`, `type="email"` and `minLength` before
// submitting; the API checks again, since anyone can skip the browser.
function Field({
  label,
  name,
  hint,
  ...input
}: { label: string; name: string; hint?: string } & ComponentProps<"input">) {
  const hintId = hint ? `${name}-hint` : undefined;
  return (
    <div>
      <label htmlFor={name} className="block text-sm font-medium">
        {label}
      </label>
      <input
        id={name}
        name={name}
        required
        aria-describedby={hintId}
        className="mt-1 w-full rounded-lg border border-line bg-white px-3 py-2.5 focus:border-brand"
        {...input}
      />
      {hint && (
        <p id={hintId} className="mt-1 text-xs text-muted">
          {hint}
        </p>
      )}
    </div>
  );
}

function FormError({ message }: { message?: string }) {
  // role="alert" makes screen readers announce the message when it appears.
  return message ? (
    <p role="alert" className="rounded-lg bg-blush px-3 py-2 text-sm text-brand">
      {message}
    </p>
  ) : null;
}

function SubmitButton({ pending, idle, busy }: { pending: boolean; idle: string; busy: string }) {
  return (
    <button
      type="submit"
      disabled={pending}
      className="w-full rounded-full bg-accent px-7 py-3 font-semibold text-ink hover:bg-accent-dark disabled:opacity-60"
    >
      {pending ? busy : idle}
    </button>
  );
}
