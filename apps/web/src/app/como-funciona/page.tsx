import Link from "next/link";
import { PublicArticle } from "@/components/layout/public-article";
import { publicMetadata } from "@/lib/public-metadata";
export const metadata = publicMetadata(
  "/como-funciona",
  "Cómo funciona",
  "Encuentra viviendas en arriendo y habla directamente con el anunciante.",
  true,
);
export default function Page() {
  return (
    <PublicArticle
      title="Cómo funciona"
      intro="Encuentra viviendas en arriendo y habla directamente con el anunciante."
    >
      <h2>Buscar una vivienda</h2>
      <p>
        Elige el sector, el presupuesto y las habitaciones. Puedes compartir la
        dirección del catálogo para conservar esos filtros.
      </p>
      <h2>Organizar una visita</h2>
      <p>
        Abre la ficha e ingresa a tu cuenta para escribir al anunciante.
        Confirma el horario y el punto de encuentro en privado.
      </p>
      <h2>Publicar</h2>
      <p>
        Desde tu cuenta puedes registrar el inmueble y consultar el estado de
        revisión en el panel.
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
