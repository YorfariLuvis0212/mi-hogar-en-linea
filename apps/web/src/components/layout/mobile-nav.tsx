"use client";

import Link from "next/link";
import { useState } from "react";

import { AnimatedActionIcon } from "@/components/ui/animated-action-icon";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { SignOutButton } from "@/modules/identity/sign-out-button";

export type NavLink = { href: string; label: string };

type MobileNavProps = {
  links: NavLink[];
  accountLinks: NavLink[];
  isAuthenticated: boolean;
};

const guestLinks = [
  { href: "/ingresar", label: "Iniciar sesión" },
  { href: "/registro", label: "Crear cuenta" },
];

export function MobileNav({
  links,
  accountLinks,
  isAuthenticated,
}: MobileNavProps) {
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={<Button variant="ghost" size="icon" aria-label="Abrir menú" />}
      >
        <AnimatedActionIcon icon="menu" animate={open} />
      </SheetTrigger>
      <SheetContent side="right" className="mobile-nav-sheet w-72">
        <SheetHeader>
          <SheetTitle>Navegación</SheetTitle>
        </SheetHeader>
        <nav className="flex flex-col gap-1 px-4" aria-label="Menú móvil">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onNavigate={() => setOpen(false)}
              className="hover:bg-muted rounded-md px-2 py-2 text-sm font-medium"
            >
              {link.label}
            </Link>
          ))}
          <div className="my-2 border-t" aria-hidden="true" />
          {(isAuthenticated ? accountLinks : guestLinks).map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onNavigate={() => setOpen(false)}
              className="text-muted-foreground hover:bg-muted rounded-md px-2 py-2 text-sm font-medium"
            >
              {link.label}
            </Link>
          ))}
          {isAuthenticated ? (
            <div className="px-2 pt-3">
              <SignOutButton />
            </div>
          ) : null}
        </nav>
      </SheetContent>
    </Sheet>
  );
}
