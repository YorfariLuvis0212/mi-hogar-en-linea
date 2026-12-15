"use client";

import Link from "next/link";

/**
 * Último recurso cuando falla el layout raíz. Como no hereda `globals.css` ni
 * la tipografía del producto, define aquí lo mínimo para seguir siendo legible
 * y accesible.
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="es">
      <body
        style={{
          display: "grid",
          minHeight: "100dvh",
          placeItems: "center",
          margin: 0,
          padding: "1.25rem",
          background: "#faf9f6",
          color: "#23352c",
          fontFamily:
            "Nunito, ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif",
        }}
      >
        <main
          style={{
            width: "min(100%, 36rem)",
            border: "1px solid #d8dfd9",
            borderRadius: "1rem",
            padding: "clamp(1.4rem, 5vw, 2.6rem)",
            background: "#ffffff",
          }}
        >
          <h1 style={{ margin: 0, fontSize: "1.7rem", lineHeight: 1.15 }}>
            La aplicación no pudo cargar
          </h1>
          <p style={{ margin: "0.7rem 0 0", color: "#5b6660", lineHeight: 1.55 }}>
            Ocurrió un error inesperado. Vuelve a intentarlo; si persiste,
            recarga la página en unos minutos.
          </p>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "0.75rem",
              marginTop: "1.1rem",
            }}
          >
            <button
              type="button"
              onClick={reset}
              style={{
                minHeight: "2.75rem",
                border: 0,
                borderRadius: "0.5rem",
                paddingInline: "1rem",
                background: "#32634d",
                color: "#faf9f6",
                font: "inherit",
                fontWeight: 800,
                cursor: "pointer",
              }}
            >
              Volver a intentar
            </button>
            <Link
              href="/"
              style={{
                display: "inline-flex",
                minHeight: "2.75rem",
                alignItems: "center",
                color: "#254e3c",
                fontWeight: 800,
              }}
            >
              Ir al inicio
            </Link>
          </div>
          {error.digest ? (
            <p style={{ margin: "1rem 0 0", color: "#5b6660", fontSize: "0.8rem" }}>
              Referencia: {error.digest}
            </p>
          ) : null}
        </main>
      </body>
    </html>
  );
}
