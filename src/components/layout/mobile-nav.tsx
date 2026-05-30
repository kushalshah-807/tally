"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils/cn";
import { signOut } from "@/app/(auth)/actions";

const NAV = [
  { href: "/dashboard", label: "Overview" },
  { href: "/invoices", label: "Invoices" },
  { href: "/clients", label: "Clients" },
] as const;

export function MobileNav({ email }: { email: string }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  return (
    <div className="md:hidden">
      <header className="bg-surface/80 flex items-center justify-between border-b border-line px-5 py-3 backdrop-blur">
        <Link href="/dashboard" className="flex items-center gap-2">
          <span className="grid h-7 w-7 place-items-center rounded-md bg-ink font-display text-paper">
            T
          </span>
          <span className="font-display text-lg">Tally</span>
        </Link>
        <button
          onClick={() => setOpen(true)}
          aria-label="Open menu"
          className="hover:bg-line/50 rounded-lg p-2 text-muted"
        >
          <svg
            width="22"
            height="22"
            viewBox="0 0 22 22"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          >
            <path d="M4 7h14M4 11h14M4 15h14" />
          </svg>
        </button>
      </header>

      {open && (
        <div className="fixed inset-0 z-50">
          <button
            aria-label="Close menu"
            className="bg-ink/30 absolute inset-0 animate-scale-in"
            onClick={() => setOpen(false)}
          />
          <div className="absolute right-0 top-0 h-full w-72 animate-fade-up bg-surface p-6 shadow-pop">
            <nav className="mt-4 flex flex-col gap-1">
              {NAV.map(({ href, label }) => {
                const active = pathname.startsWith(href);
                return (
                  <Link
                    key={href}
                    href={href}
                    onClick={() => setOpen(false)}
                    className={cn(
                      "rounded-lg px-3 py-2.5 text-sm font-medium",
                      active ? "bg-accent-soft text-accent" : "text-muted",
                    )}
                  >
                    {label}
                  </Link>
                );
              })}
            </nav>
            <div className="mt-6 border-t border-line pt-4">
              <p className="px-3 text-xs text-faint">{email}</p>
              <form action={signOut}>
                <button className="mt-1 px-3 py-2 text-sm font-medium text-muted">
                  Sign out
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
