import { Wordmark } from "./wordmark";
import { verifiedPhoto } from "@/lib/verified-media";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Suspense } from "react";
import { NavbarSearch } from "@/components/search/navbar-search";
import { MobileNav } from "./mobile-nav";
import { PrimaryNav } from "./primary-nav";
import { UserMenu } from "./user-menu";
import { getSession } from "@/modules/identity/session";
const links = [
  { href: "/inmuebles", label: "Explorar viviendas" },
  { href: "/como-funciona", label: "Cómo funciona" },
  { href: "/ayuda", label: "Ayuda" },
];
const account = [
  { href: "/panel?perfil=1", label: "Mi perfil" },
  { href: "/panel", label: "Mi panel" },
  { href: "/panel/favoritos", label: "Favoritos" },
  { href: "/panel/mensajes", label: "Mensajes" },
];
export async function SiteHeader() {
  const session = await getSession();
  return (
    <header className="masthead">
      <div className="public-wrap nav-inner">
        <Wordmark />
        <PrimaryNav links={links} />
        <Suspense>
          <NavbarSearch />
        </Suspense>
        <div className="nav-actions">
          <Link className="publish-link" href="/panel/inmuebles/nuevo">
            Publicar vivienda <ArrowUpRight size={16} />
          </Link>
          {session ? (
            <UserMenu
              name={session.user.name}
              email={session.user.email}
              seed={session.user.id}
              photo={verifiedPhoto(session.user.image ?? null)?.src}
            />
          ) : (
            <Link className="action login-link" href="/ingresar">
              Ingresar
            </Link>
          )}
          <div className="mobile-toggle">
            <MobileNav
              links={[
                ...links,
                { href: "/panel/inmuebles/nuevo", label: "Publicar vivienda" },
              ]}
              accountLinks={account}
              isAuthenticated={Boolean(session)}
            />
          </div>
        </div>
      </div>
    </header>
  );
}
