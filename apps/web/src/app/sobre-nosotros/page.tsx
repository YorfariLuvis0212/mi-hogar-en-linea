import Link from "next/link";
import { PublicArticle } from "@/components/layout/public-article";
import { publicMetadata } from "@/lib/public-metadata";
export const metadata = publicMetadata(
  "/sobre-nosotros",
  "Sobre nosotros",
  "Mi Hogar en Línea reúne a quienes ofrecen y buscan vivienda en arriendo en Quibdó, Chocó.",
  true,
);
export default function Page() {
  return (
    <PublicArticle
      title="Sobre nosotros"
      intro="Mi Hogar en Línea reúne a quienes ofrecen y buscan vivienda en arriendo en Quibdó, Chocó."
    >
      <h2>Contacto directo</h2>
      <p>
        Cada anunciante gestiona su publicación. Las preguntas, las visitas y
        las condiciones se acuerdan entre las partes.
      </p>
      <h2>Información local</h2>
      <p>
        El catálogo organiza las viviendas por sector para facilitar la búsqueda
        sin publicar direcciones exactas.
      </p>
      <div className="button-row">
        <Link className="action" href="/inmuebles">
          Explorar viviendas
        </Link>
        <Link className="text-link" href="/contacto">
          Contacto
        </Link>
      </div>
    </PublicArticle>
  );
}
