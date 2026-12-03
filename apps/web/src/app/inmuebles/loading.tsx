export default function Loading() {
  return (
    <section className="public-wrap public-page" role="status">
      <p className="loading-title">Cargando viviendas…</p>
      <div className="catalog-loading-grid" aria-hidden="true">
        <div className="loading-block" />
        <div className="loading-block" />
        <div className="loading-block" />
      </div>
    </section>
  );
}
