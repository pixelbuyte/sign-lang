"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/learn", label: "Learn" },
  { href: "/practice", label: "Practice" },
  { href: "/camera", label: "Live Camera" },
] as const;

export function ModeNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Main modes"
      className="border-b border-[var(--sk-border)] bg-[var(--sk-surface-2)] px-4 py-2"
    >
      <div className="mx-auto flex max-w-6xl gap-2">
        {links.map(({ href, label }) => {
          const active =
            href === "/camera"
              ? pathname.startsWith("/camera")
              : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={`rounded-md px-3 py-2 text-sm font-medium ${
                active
                  ? "bg-[var(--sk-accent)] text-[var(--sk-on-accent)]"
                  : "text-[var(--sk-fg)] hover:bg-[var(--sk-muted-bg)]"
              }`}
            >
              {label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
