export default function Loading() {
  return (
    <section className="panel-loading" role="status">
      <p className="loading-title">Cargando tu panel…</p>
      <div className="catalog-loading-grid" aria-hidden="true">
        <div className="loading-block" />
        <div className="loading-block" />
      </div>
    </section>
  );
}
