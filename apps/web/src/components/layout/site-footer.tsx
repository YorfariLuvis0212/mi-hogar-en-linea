import Link from "next/link";

import { Wordmark } from "./wordmark";

const explore = [
  ["Explorar viviendas", "/inmuebles"],
  ["Cómo funciona", "/como-funciona"],
  ["Ayuda", "/ayuda"],
];

const information = [
  ["Sobre nosotros", "/sobre-nosotros"],
  ["Contacto", "/contacto"],
  ["Privacidad", "/privacidad"],
  ["Términos", "/terminos"],
];

export function SiteFooter() {
  return (
    <footer className="site-foot">
      <div className="public-wrap">
        <div className="foot-inner">
          <div className="foot-brand">
            <Wordmark />
            <p>
              Vivienda en arriendo en Quibdó, Chocó. Un marketplace local para
              encontrar hogar y hablar directamente con quien publica.
            </p>
          </div>
          <nav className="foot-nav" aria-label="Pie de página">
            <div>
              <p className="foot-title">Explorar</p>
              {explore.map(([name, path]) => (
                <Link key={path} href={path}>
                  {name}
                </Link>
              ))}
            </div>
            <div>
              <p className="foot-title">Información</p>
              {information.map(([name, path]) => (
                <Link key={path} href={path}>
                  {name}
                </Link>
              ))}
            </div>
          </nav>
        </div>
        <div className="foot-base">
          <span>© 2026 Mi Hogar en Línea</span>
          <span>Hecho en el Chocó · Colombia</span>
        </div>
      </div>
    </footer>
  );
}
