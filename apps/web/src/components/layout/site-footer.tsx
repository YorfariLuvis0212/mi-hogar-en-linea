import { Wordmark } from "./wordmark";
import Link from "next/link";
const links = [
  ["Cómo funciona", "/como-funciona"],
  ["Sobre nosotros", "/sobre-nosotros"],
  ["Contacto", "/contacto"],
  ["Ayuda", "/ayuda"],
  ["Privacidad", "/privacidad"],
  ["Términos", "/terminos"],
];
export function SiteFooter() {
  return (
    <footer className="site-foot">
      <div className="public-wrap">
        <Wordmark />
        <p>Vivienda en arriendo · Quibdó, Chocó</p>
        <nav aria-label="Pie de página">
          {links.map(([name, path]) => (
            <Link key={path} href={path}>
              {name}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
