"use client";

import { Building2, ChevronDown, Search, UserRound, X } from "lucide-react";
import Link from "next/link";
import { useRef, useState } from "react";

const topics = [
  {
    id: "buscar",
    label: "Buscar vivienda",
    icon: Search,
    entries: [
      {
        question: "¿Cómo guardo una búsqueda?",
        answer:
          "Ajusta los filtros y copia la dirección de la página. Al abrir ese enlace se conservarán tus criterios.",
      },
      {
        question: "¿Dónde veo las viviendas que guardé?",
        answer: "Entra en tu cuenta y abre Favoritos en el panel.",
        link: { label: "Abrir Favoritos", href: "/panel/favoritos" },
      },
      {
        question: "¿Cómo contacto a quien publica una vivienda?",
        answer:
          "Abre la ficha e inicia sesión para enviar un mensaje al anunciante o solicitar una visita.",
      },
      {
        question: "¿Por qué no aparece la dirección exacta?",
        answer:
          "El catálogo muestra el barrio. Si acuerdas una visita, pide la dirección al anunciante por mensaje privado.",
      },
    ],
  },
  {
    id: "publicar",
    label: "Publicar una vivienda",
    icon: Building2,
    entries: [
      {
        question: "¿Cómo publico mi vivienda?",
        answer:
          "Entra en tu cuenta y completa el formulario con el barrio, el canon, las características y las fotos.",
        link: { label: "Publicar vivienda", href: "/panel/inmuebles/nuevo" },
      },
      {
        question: "¿Dónde veo el estado de mi publicación?",
        answer:
          "En Mis inmuebles puedes consultar el estado. La vivienda aparece en el catálogo cuando se aprueba.",
        link: { label: "Ir a Mis inmuebles", href: "/panel/inmuebles" },
      },
      {
        question: "¿Puedo pausar una publicación?",
        answer:
          "Sí. Abre Mis inmuebles y elige Pausar en una publicación aprobada. Puedes activarla de nuevo cuando vuelva a estar disponible.",
      },
    ],
  },
  {
    id: "cuenta",
    label: "Cuenta y acceso",
    icon: UserRound,
    entries: [
      {
        question: "¿Qué hago si olvidé mi contraseña?",
        answer:
          "Revisa las opciones disponibles para recuperar el acceso a tu cuenta.",
        link: { label: "Recuperar contraseña", href: "/recuperar-contrasena" },
      },
      {
        question: "¿Dónde cambio mis datos?",
        answer:
          "Abre Perfil en tu panel para actualizar el nombre y el teléfono de tu cuenta.",
        link: { label: "Abrir mi perfil", href: "/panel?perfil=1" },
      },
    ],
  },
];

function normalize(text: string) {
  return text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

export function HelpTopics() {
  const [query, setQuery] = useState("");
  const search = useRef<HTMLInputElement>(null);
  const terms = normalize(query).trim().split(/\s+/).filter(Boolean);
  const results = topics
    .map((topic) => ({
      ...topic,
      entries: topic.entries.filter(({ question, answer }) => {
        const text = normalize([topic.label, question, answer].join(" "));
        return terms.every((term) => text.includes(term));
      }),
    }))
    .filter(({ entries }) => entries.length > 0);
  const count = results.reduce((sum, topic) => sum + topic.entries.length, 0);

  function clearSearch() {
    setQuery("");
    search.current?.focus();
  }

  return (
    <>
      <div className="help-search" role="search" aria-label="Buscar en ayuda">
        <label htmlFor="help-query">Buscar una pregunta</label>
        <div className="help-search-field">
          <Search size={19} aria-hidden="true" />
          <input
            id="help-query"
            ref={search}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Ej. visitas o contraseña"
          />
          {query && (
            <button
              type="button"
              aria-label="Limpiar búsqueda"
              onClick={clearSearch}
            >
              <X size={18} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
      <p className="sr-only" role="status">
        {terms.length > 0
          ? `${count} ${count === 1 ? "respuesta encontrada" : "respuestas encontradas"}`
          : ""}
      </p>
      {results.length ? (
        <div className="help-grid">
          <nav aria-label="Temas de ayuda" className="help-index">
            {results.map(({ id, label, icon: Icon }) => (
              <Link href={"#" + id} key={id}>
                <Icon size={17} aria-hidden="true" />
                {label}
              </Link>
            ))}
          </nav>
          <div className="help-groups">
            {results.map(({ id, label, entries }) => (
              <section
                key={id}
                id={id}
                className="help-group"
                aria-labelledby={id + "-heading"}
              >
                <h2 id={id + "-heading"}>{label}</h2>
                {entries.map(({ question, answer, link }) => (
                  <details
                    key={question}
                    className="help-question workspace-disclosure"
                  >
                    <summary>
                      <span>{question}</span>
                      <ChevronDown size={17} aria-hidden="true" />
                    </summary>
                    <div className="workspace-details">
                      <p>{answer}</p>
                      {link && (
                        <Link href={link.href} className="text-link">
                          {link.label}
                        </Link>
                      )}
                    </div>
                  </details>
                ))}
              </section>
            ))}
          </div>
        </div>
      ) : (
        <div className="help-empty">
          <h2>No encontramos esa pregunta</h2>
          <p>Prueba con una palabra más corta o consulta todos los temas.</p>
          <button type="button" className="text-link" onClick={clearSearch}>
            Ver todos los temas
          </button>
        </div>
      )}
    </>
  );
}
