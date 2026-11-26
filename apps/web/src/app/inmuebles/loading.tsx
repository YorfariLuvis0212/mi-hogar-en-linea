export default function Loading() {
  return (
    <section className="public-wrap public-page" role="status">
      <p className="text-lg font-semibold">Cargando viviendas…</p>
      <div className="loading-placeholder" aria-hidden="true" />
    </section>
  );
}
