import Link from "next/link";
import { getCurrentUser } from "@/lib/session";
import { AccountMenu } from "./AccountMenu";

// The right end of the header: the account icon when signed in, otherwise a
// "Sign in" link. A Server Component: it reads the cookie and asks the API on
// the server, then sends only the name and email to the browser.
export async function AccountArea() {
  const user = await getCurrentUser();
  if (!user) {
    return (
      <Link href="/sign-in" className="py-1 text-sm hover:text-accent">
        Sign in
      </Link>
    );
  }
  return <AccountMenu name={user.name} email={user.email} />;
}

// Shown while AccountArea loads: an empty circle the same size as the icon,
// so the header doesn't jump when the real content arrives.
export function AccountAreaFallback() {
  return <div className="h-9 w-9 rounded-full bg-white/15" aria-hidden />;
}
