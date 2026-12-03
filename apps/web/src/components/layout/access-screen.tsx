import { ArrowLeft, ArrowUpRight, KeyRound, ShieldCheck } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { Wordmark } from "@/components/layout/wordmark";

export function AccessScreen({
  title,
  intro,
  mode,
  redirectTo,
  children,
}: {
  title: string;
  intro: string;
  mode: "login" | "register" | "recover";
  redirectTo: string;
  children: ReactNode;
}) {
  const query =
    redirectTo === "/panel"
      ? ""
      : "?redirect=" + encodeURIComponent(redirectTo);

  return (
    <div className="access-page">
      <div className="access-top">
        <Wordmark />
        <Link className="back-link" href="/">
          <ArrowLeft size={16} aria-hidden="true" />
          Volver al inicio
        </Link>
      </div>
      <div className="access-grid">
        <aside className="access-context">
          <div>
            <span className="access-context-icon">
              <KeyRound size={25} aria-hidden="true" />
            </span>
            <p className="access-context-title">
              Tus arriendos en un solo lugar
            </p>
            <p>
              Guarda las viviendas que te interesan, conversa con anunciantes y
              organiza tus visitas desde tu cuenta.
            </p>
            <Link href="/inmuebles" className="text-link">
              Explorar viviendas <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
          </div>
          <p className="access-privacy">
            <ShieldCheck size={19} aria-hidden="true" /> Tus conversaciones son
            privadas.
          </p>
        </aside>
        <section className="access-workspace" aria-labelledby="access-heading">
          <div className="access-panel">
            <nav className="access-modes" aria-label="Acceso a tu cuenta">
              <Link
                href={"/ingresar" + query}
                aria-current={mode === "login" ? "page" : undefined}
              >
                Ingresar
              </Link>
              <Link
                href={"/registro" + query}
                aria-current={mode === "register" ? "page" : undefined}
              >
                Crear cuenta
              </Link>
            </nav>
            <header className="access-heading">
              <h1 id="access-heading">{title}</h1>
              <p>{intro}</p>
            </header>
            <div className="auth-box">{children}</div>
            <div className="access-resources">
              <Link href="/ayuda">Ayuda</Link>
              <Link href="/privacidad">Privacidad</Link>
              <Link href="/terminos">Términos</Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
