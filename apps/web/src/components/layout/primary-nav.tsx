"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import type { NavLink } from "@/components/layout/mobile-nav";

export function PrimaryNav({ links }: { links: NavLink[] }) {
  const pathname = usePathname();

  return (
    <nav className="top-links" aria-label="Principal">
      {links.map(({ href, label }) => (
        <Link
          key={href}
          href={href}
          aria-current={
            pathname === href
              ? "page"
              : pathname.startsWith(`${href}/`)
                ? "location"
                : undefined
          }
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
