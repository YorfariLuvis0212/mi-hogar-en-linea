import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Search } from "lucide-react";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

const usefulLinks = [
  { href: "/como-funciona", label: "Cómo funciona" },
  { href: "/ayuda", label: "Ayuda" },
  { href: "/contacto", label: "Contacto" },
  { href: "/panel/inmuebles/nuevo", label: "Publicar vivienda" },
];

function ArticleAside() {
  return (
    <>
      <div className="aside-card aside-cta">
        <p className="kicker">Explora Quibdó</p>
        <h2>Encuentra tu próximo hogar</h2>
        <p>Filtra por barrio, presupuesto y habitaciones.</p>
        <Link className="action" href="/inmuebles">
          <Search size={16} aria-hidden="true" />
          Ver viviendas
        </Link>
      </div>
      <div className="aside-card">
        <h2>Enlaces útiles</h2>
        <nav className="aside-links" aria-label="Enlaces útiles">
          {usefulLinks.map((link) => (
            <Link key={link.href} href={link.href}>
              {link.label}
              <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
          ))}
        </nav>
      </div>
    </>
  );
}

export function PublicArticle({
  title,
  intro,
  children,
  back = "/",
  backLabel = "Volver al inicio",
  aside,
  variant = "content",
}: {
  title: string;
  intro?: string;
  children: ReactNode;
  back?: string;
  backLabel?: string;
  aside?: ReactNode;
  variant?: "content" | "auth";
}) {
  return (
    <article
      className={cn(
        "public-wrap article-page",
        variant === "auth" && "auth-layout",
      )}
    >
      <div className="article-main">
        <Link className="back-link" href={back}>
          <ArrowLeft size={17} />
          {backLabel}
        </Link>
        <h1>{title}</h1>
        {intro && <p className="article-intro">{intro}</p>}
        {children}
      </div>
      <aside className="article-aside">{aside ?? <ArticleAside />}</aside>
    </article>
  );
}
