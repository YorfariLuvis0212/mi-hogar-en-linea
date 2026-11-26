"use client";
export default function CatalogError({ reset }: { reset: () => void }) {
  return (
    <section className="public-wrap public-page">
      <h1>No pudimos cargar esta página</h1>
      <button className="action" onClick={reset}>
        Volver a intentar
      </button>
    </section>
  );
}
