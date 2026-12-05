import Link from "next/link";
import { ArrowUpRight, MessageCircle } from "lucide-react";

import { HelpTopics } from "@/components/feedback/help-topics";
import { publicMetadata } from "@/lib/public-metadata";

export const metadata = publicMetadata(
  "/ayuda",
  "Ayuda",
  "Resuelve dudas sobre la búsqueda, las visitas y tu cuenta.",
  true,
);

export default function Page() {
  return (
    <div className="public-wrap support-page">
      <header className="support-head">
        <h1>Centro de ayuda</h1>
        <p>Encuentra respuestas sobre viviendas, publicaciones y tu cuenta.</p>
      </header>
      <HelpTopics />
      <section className="support-contact">
        <MessageCircle size={22} aria-hidden="true" />
        <div>
          <h2>¿Sigues con dudas?</h2>
          <p>Consulta las opciones de contacto.</p>
        </div>
        <Link href="/contacto" className="text-link">
          Contacto <ArrowUpRight size={16} aria-hidden="true" />
        </Link>
      </section>
    </div>
  );
}
