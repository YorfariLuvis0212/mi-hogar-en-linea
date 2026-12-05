import Link from "next/link";
import { PublicArticle } from "@/components/layout/public-article";
import { publicMetadata } from "@/lib/public-metadata";
export const metadata = publicMetadata(
  "/terminos",
  "Términos de uso",
  "Borrador informativo pendiente de revisión y aprobación.",
  false,
);
export default function Page() {
  return (
    <PublicArticle
      title="Términos de uso"
      intro="Borrador informativo pendiente de revisión y aprobación."
    >
      <h2>Uso del catálogo</h2>
      <p>
        Mi Hogar en Línea facilita la búsqueda y el contacto. El precio, la
        disponibilidad y las condiciones se confirman directamente con el
        anunciante.
      </p>
      <h2>Al publicar</h2>
      <p>
        Publica información actualizada y utiliza únicamente fotografías que
        tengas autorización para compartir.
      </p>
      <h2>Antes de acordar un arriendo</h2>
      <p>
        Visita la vivienda, verifica con quién estás tratando y revisa las
        condiciones antes de hacer pagos.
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
