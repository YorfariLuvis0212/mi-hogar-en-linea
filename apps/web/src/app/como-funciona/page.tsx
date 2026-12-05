import Link from "next/link";
import { ArrowRight, Building2, Search, ShieldCheck } from "lucide-react";

import { publicMetadata } from "@/lib/public-metadata";

export const metadata = publicMetadata(
  "/como-funciona",
  "Cómo funciona",
  "Encuentra viviendas en arriendo y habla directamente con el anunciante.",
  true,
);

const journeys = [
  {
    title: "Busco vivienda",
    icon: Search,
    steps: [
      {
        title: "Filtra por lo que necesitas",
        text: "Busca por barrio, presupuesto y número de habitaciones.",
      },
      {
        title: "Compara y guarda opciones",
        text: "Revisa fotos, precios y características. Guarda tus favoritas cuando inicies sesión.",
      },
      {
        title: "Escribe y coordina una visita",
        text: "Abre la ficha, envía un mensaje y acuerda el horario de la visita con quien publica.",
      },
    ],
    href: "/inmuebles",
    action: "Explorar viviendas",
  },
  {
    title: "Quiero publicar",
    icon: Building2,
    steps: [
      {
        title: "Completa tu publicación",
        text: "Agrega fotos, canon, características y el barrio de tu vivienda.",
      },
      {
        title: "Consulta el estado de revisión",
        text: "Sigue el estado desde Mis inmuebles. La vivienda aparece en el catálogo cuando se aprueba.",
      },
      {
        title: "Responde mensajes y visitas",
        text: "Usa tu panel para responder a interesados y organizar las solicitudes de visita.",
      },
    ],
    href: "/panel/inmuebles/nuevo",
    action: "Publicar vivienda",
  },
];

export default function Page() {
  return (
    <div className="public-wrap support-page">
      <header className="support-head">
        <h1>Cómo funciona</h1>
        <p>Encuentra vivienda o publica la tuya para arrendar en Quibdó.</p>
      </header>
      <div className="guide-grid">
        {journeys.map(({ title, icon: Icon, steps, href, action }) => (
          <section className="guide-card" key={title} aria-label={title}>
            <header className="guide-card-heading">
              <span className="guide-icon">
                <Icon size={21} aria-hidden="true" />
              </span>
              <h2>{title}</h2>
            </header>
            <ol className="guide-steps">
              {steps.map((step, index) => (
                <li key={step.title}>
                  <span className="guide-step-number" aria-hidden="true">
                    {index + 1}
                  </span>
                  <div>
                    <h3>{step.title}</h3>
                    <p>{step.text}</p>
                  </div>
                </li>
              ))}
            </ol>
            <Link className="action" href={href}>
              {action} <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </section>
        ))}
      </div>
      <section className="support-contact">
        <ShieldCheck size={22} aria-hidden="true" />
        <div>
          <h2>La dirección exacta se comparte en privado</h2>
          <p>En el catálogo se muestra el barrio de la vivienda.</p>
        </div>
        <Link href="/ayuda" className="text-link">
          Ver preguntas frecuentes <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </section>
    </div>
  );
}
