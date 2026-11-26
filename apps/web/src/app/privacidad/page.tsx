import Link from "next/link";
import { PublicArticle } from "@/components/layout/public-article";
import { publicMetadata } from "@/lib/public-metadata";
export const metadata = publicMetadata(
  "/privacidad",
  "Privacidad",
  "Borrador informativo pendiente de revisión y aprobación.",
  false,
);
export default function Page() {
  return (
    <PublicArticle
      title="Privacidad"
      intro="Borrador informativo pendiente de revisión y aprobación."
    >
      <h2>Información que muestra el catálogo</h2>
      <p>
        La ficha pública muestra el sector y el nombre del anunciante. La
        dirección exacta y el teléfono no forman parte de la ficha pública.
      </p>
      <h2>Información de la cuenta</h2>
      <p>
        El acceso a los mensajes, favoritos y visitas requiere iniciar sesión.
        Evita compartir documentos de identidad o información bancaria por chat.
      </p>
      <h2>Consultas</h2>
      <p>
        La política definitiva y su canal de atención se publicarán una vez
        aprobados.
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
