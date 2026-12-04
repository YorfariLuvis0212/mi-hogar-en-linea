import Link from "next/link";
import { prisma } from "@mh/database";

import { PublicArticle } from "@/components/layout/public-article";
import { publicMetadata } from "@/lib/public-metadata";
import { getSession } from "@/modules/identity/session";
import { propertyPath } from "@/modules/properties/public-search";
import { PUBLIC_WHERE } from "@/modules/properties/service";
import { ReportForm } from "@/modules/reports/report-form";

export const metadata = publicMetadata(
  "/contacto",
  "Contacto",
  "Cómo contactar al anunciante y consultar los canales de atención.",
);

export default async function Contact({
  searchParams,
}: PageProps<"/contacto">) {
  const q = await searchParams;
  if (q.motivo === "reporte" && typeof q.inmueble === "string") {
    const id = q.inmueble.trim();
    const property =
      id.length > 0 &&
      id.length <= 100 &&
      (await prisma.property.findFirst({
        where: { ...PUBLIC_WHERE, id },
        select: { id: true, title: true, ownerId: true },
      }));
    if (!property)
      return (
        <PublicArticle
          title="Publicación no disponible"
          back="/inmuebles"
          backLabel="Volver al catálogo"
        >
          <p>La vivienda ya no está visible en el catálogo.</p>
        </PublicArticle>
      );

    const session = await getSession();
    const url =
      "/contacto?" + new URLSearchParams({ motivo: "reporte", inmueble: id });
    return (
      <PublicArticle
        title="Reportar publicación"
        intro={property.title}
        back={propertyPath(property)}
        backLabel="Volver a la vivienda"
      >
        {!session ? (
          <>
            <p>
              Inicia sesión para enviar este reporte al equipo de
              administración.
            </p>
            <Link
              className="action"
              href={"/ingresar?redirect=" + encodeURIComponent(url)}
            >
              Iniciar sesión
            </Link>
          </>
        ) : session.user.status !== "ACTIVE" ? (
          <Link className="text-link" href="/cuenta-suspendida">
            Consultar el estado de mi cuenta
          </Link>
        ) : session.user.id === property.ownerId ? (
          <p>
            Esta publicación pertenece a tu cuenta. Puedes actualizarla desde{" "}
            <Link className="text-link" href="/panel/inmuebles">
              Mis inmuebles
            </Link>
            .
          </p>
        ) : (
          <ReportForm propertyId={id} />
        )}
      </PublicArticle>
    );
  }

  return (
    <PublicArticle
      title="Contacto"
      intro="Para preguntar por una vivienda, abre su ficha y elige contactar al anunciante."
    >
      <h2>Conversaciones sobre viviendas</h2>
      <p>Los mensajes y las solicitudes de visita quedan en tu cuenta.</p>
      <Link className="text-link" href="/panel/mensajes">
        Abrir mis mensajes
      </Link>
      <h2>Ayuda con la plataforma</h2>
      <p>Encuentra orientación sobre tus publicaciones, visitas y reportes.</p>
      <Link className="text-link" href="/ayuda">
        Consultar la ayuda
      </Link>
    </PublicArticle>
  );
}
