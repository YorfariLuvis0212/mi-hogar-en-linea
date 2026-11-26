import Link from "next/link";
import { PublicArticle } from "@/components/layout/public-article";
import { publicMetadata } from "@/lib/public-metadata";
export const metadata = publicMetadata(
  "/ayuda",
  "Ayuda",
  "Resuelve dudas sobre la búsqueda, las visitas y tu cuenta.",
  true,
);
export default function Page() {
  return (
    <PublicArticle
      title="Ayuda"
      intro="Resuelve dudas sobre la búsqueda, las visitas y tu cuenta."
    >
      <h2>¿Cómo guardo una búsqueda?</h2>
      <p>
        Ajusta los filtros y copia la dirección de la página. Al abrirla de
        nuevo, se conservarán tus criterios.
      </p>
      <h2>¿Dónde encuentro mis favoritos?</h2>
      <p>
        Ingresa con tu cuenta, guarda una vivienda y abre Favoritos en tu panel.
      </p>
      <h2>¿Cómo contacto al propietario?</h2>
      <p>
        Abre la ficha de la vivienda. Enviar un mensaje y solicitar una visita
        requieren una cuenta activa.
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
