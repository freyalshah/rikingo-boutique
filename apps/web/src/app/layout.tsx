import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AccountArea, AccountAreaFallback } from "@/components/AccountArea";
import { Logo } from "@/components/Logo";
import { Jost, Marcellus } from "next/font/google";
import "./globals.css";

const jost = Jost({ variable: "--font-jost", subsets: ["latin"] });
const marcellus = Marcellus({
  variable: "--font-marcellus",
  subsets: ["latin"],
  weight: "400",
});

export const metadata: Metadata = {
  title: "Rikingo Boutique",
  description: "Handpicked fashion, delivered to your door.",
};

const nav = [
  { href: "/", label: "New in" },
  { href: "/", label: "Dresses" },
  { href: "/", label: "Sale" },
];

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${jost.variable} ${marcellus.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <header className="bg-brand text-white">
          {/* Phones: logo + account on top, links on their own row below.
              From sm up: everything on one row. */}
          <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-3 px-4 py-4">
            <Link href="/" aria-label="Rikingo Boutique home" className="mr-auto">
              <Logo />
            </Link>
            <nav
              aria-label="Main"
              className="order-last flex w-full gap-6 text-sm sm:order-none sm:w-auto"
            >
              {nav.map((n) => (
                <Link key={n.label} href={n.href} className="py-1 hover:text-accent">
                  {n.label}
                </Link>
              ))}
            </nav>
            {/* Reads the sign-in cookie, so it renders per request; the rest
                of the header is built ahead of time and shows instantly. */}
            <Suspense fallback={<AccountAreaFallback />}>
              <AccountArea />
            </Suspense>
          </div>
        </header>

        <main className="flex-1">{children}</main>

        <footer className="bg-brand text-sm text-white/70">
          <div className="mx-auto max-w-6xl px-4 py-8">
            © Rikingo Boutique
          </div>
        </footer>
      </body>
    </html>
  );
}
