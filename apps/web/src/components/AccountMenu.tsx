"use client";

// The round account button and its drop-down. A Client Component because it
// keeps open/closed state and listens for clicks and the Escape key.

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { signOut } from "@/app/auth-actions";

const items = [
  { href: "/cart", label: "Cart" },
  { href: "/liked", label: "Liked products" },
  { href: "/orders", label: "Order history" },
];

export function AccountMenu({ name, email }: { name: string; email: string }) {
  const [open, setOpen] = useState(false);
  const wrapper = useRef<HTMLDivElement>(null);
  const menuId = useId();

  // While open, close on a click anywhere outside the menu, or on Escape.
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!wrapper.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={wrapper} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={`Account menu for ${name}`}
        className="flex h-9 w-9 items-center justify-center rounded-full bg-white font-semibold text-brand ring-2 ring-white/40 hover:ring-accent"
      >
        {initial(name)}
      </button>

      {open && (
        <div
          id={menuId}
          className="absolute right-0 z-20 mt-2 w-56 overflow-hidden rounded-xl bg-white text-ink shadow-lg ring-1 ring-line"
        >
          <div className="border-b border-line px-4 py-3">
            <p className="truncate font-medium">{name}</p>
            <p className="truncate text-xs text-muted">{email}</p>
          </div>
          <ul className="py-1 text-sm">
            {items.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="block px-4 py-2 hover:bg-blush"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          {/* A form, so signing out goes through the Server Action. */}
          <form action={signOut} className="border-t border-line">
            <button type="submit" className="block w-full px-4 py-2.5 text-left text-sm hover:bg-blush">
              Sign out
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

// "Asha Patel" -> "A"
function initial(name: string) {
  return name.trim().charAt(0).toUpperCase() || "?";
}
