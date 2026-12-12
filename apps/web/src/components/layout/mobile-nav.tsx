"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  ChevronRight,
  CircleHelp,
  Compass,
  Heart,
  LayoutDashboard,
  LogIn,
  MessageSquare,
  Plus,
  Sparkles,
  UserPlus,
  UserRound,
} from "lucide-react";

import { AnimatedActionIcon } from "@/components/ui/animated-action-icon";
import { AppAvatar } from "@/components/ui/app-avatar";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { SignOutButton } from "@/modules/identity/sign-out-button";

export type NavLink = { href: string; label: string };

type MobileNavUser = {
  name: string;
  email: string;
  seed: string;
  photo?: string;
};

type MobileNavProps = {
  links: NavLink[];
  accountLinks: NavLink[];
  isAuthenticated: boolean;
  user?: MobileNavUser | null;
};

const guestLinks = [
  { href: "/ingresar", label: "Iniciar sesión" },
  { href: "/registro", label: "Crear cuenta" },
];

function LinkIcon({ href }: { href: string }) {
  const props = { size: 18, strokeWidth: 1.9, "aria-hidden": true } as const;
  if (href.includes("perfil")) return <UserRound {...props} />;
  if (href === "/panel") return <LayoutDashboard {...props} />;
  if (href.includes("favoritos")) return <Heart {...props} />;
  if (href.includes("mensajes")) return <MessageSquare {...props} />;
  if (href.startsWith("/inmuebles")) return <Compass {...props} />;
  if (href === "/como-funciona") return <Sparkles {...props} />;
  if (href === "/ingresar") return <LogIn {...props} />;
  if (href === "/registro") return <UserPlus {...props} />;
  return <CircleHelp {...props} />;
}

export function MobileNav({
  links,
  accountLinks,
  isAuthenticated,
  user,
}: MobileNavProps) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const account = isAuthenticated ? accountLinks : guestLinks;

  function isCurrent(href: string) {
    const [target, query] = href.split("?");
    if (query || target === "/panel") return pathname === target && !query;
    return pathname === target || pathname.startsWith(target + "/");
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={<Button variant="ghost" size="icon" aria-label="Abrir menú" />}
      >
        <AnimatedActionIcon icon="menu" animate={open} />
      </SheetTrigger>
      <SheetContent side="right" className="mobile-nav-sheet">
        <SheetHeader className="mobile-nav-head">
          <SheetTitle>Menú</SheetTitle>
        </SheetHeader>

        {user ? (
          <Link
            href="/panel"
            className="mobile-nav-user"
            onNavigate={() => setOpen(false)}
          >
            <AppAvatar
              seed={user.seed}
              name={user.name}
              label=""
              size={44}
              photo={user.photo}
            />
            <span className="mobile-nav-user-copy">
              <strong>{user.name}</strong>
              <small>{user.email}</small>
            </span>
            <ChevronRight
              className="mobile-nav-chevron"
              size={18}
              aria-hidden="true"
            />
          </Link>
        ) : null}

        <div className="mobile-nav-body">
          <nav aria-label="Menú móvil">
            <p className="mobile-nav-label">Explorar</p>
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onNavigate={() => setOpen(false)}
                className="mobile-nav-link"
                aria-current={isCurrent(link.href) ? "page" : undefined}
              >
                <LinkIcon href={link.href} />
                {link.label}
              </Link>
            ))}

            <p className="mobile-nav-label">Tu cuenta</p>
            {account.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onNavigate={() => setOpen(false)}
                className="mobile-nav-link"
                aria-current={isCurrent(link.href) ? "page" : undefined}
              >
                <LinkIcon href={link.href} />
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="mobile-nav-publish">
            <p>
              <strong>¿Tienes una vivienda?</strong>
              <span>Publícala y recibe mensajes de interesados.</span>
            </p>
            <Link
              className="action"
              href="/panel/inmuebles/nuevo"
              onNavigate={() => setOpen(false)}
            >
              <Plus size={17} aria-hidden="true" /> Publicar vivienda
            </Link>
          </div>
        </div>

        <SheetFooter className="mobile-nav-foot">
          {isAuthenticated ? (
            <SignOutButton className="mobile-nav-signout" />
          ) : null}
          <Link
            href="/ayuda"
            className="mobile-nav-help"
            onNavigate={() => setOpen(false)}
          >
            ¿Necesitas ayuda? Visita el centro de ayuda
          </Link>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
