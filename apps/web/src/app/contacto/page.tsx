import Link from "next/link";
import { PublicArticle } from "@/components/layout/public-article";
import { ReportDraft } from "@/components/feedback/report-draft";
import { publicMetadata } from "@/lib/public-metadata";
export const metadata = publicMetadata(
  "/contacto",
  "Contacto",
  "Cómo contactar al anunciante y consultar los canales de atención.",
);
export default async function Contact({
  searchParams,
}: PageProps<"/contacto">) {
  const q = await searchParams;
  const report = q.motivo === "reporte" && typeof q.inmueble === "string";
  return (
    <PublicArticle
      title={report ? "Reportar publicación" : "Contacto"}
      intro={
        report
          ? "La recepción de reportes aún no está habilitada. Puedes conservar un borrador con la referencia de la vivienda."
          : "Para preguntar por una vivienda, abre su ficha y elige contactar al anunciante."
      }
    >
      {report && <ReportDraft id={String(q.inmueble).slice(0, 100)} />}
      <h2>Conversaciones sobre viviendas</h2>
      <p>Los mensajes y las solicitudes de visita quedan en tu cuenta.</p>
      <Link className="text-link" href="/panel/mensajes">
        Abrir mis mensajes
      </Link>
      <h2>Ayuda con la plataforma</h2>
      <p>El canal de atención del equipo está pendiente de habilitación.</p>
      <Link className="text-link" href="/ayuda">
        Consultar la ayuda
      </Link>
    </PublicArticle>
  );
}
