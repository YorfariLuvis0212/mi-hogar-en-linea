export default function Loading() {
  return (
    <article
      className="public-wrap detail-page detail-loading"
      role="status"
      aria-live="polite"
    >
      <p className="loading-title">Cargando vivienda…</p>
      <div className="detail-layout" aria-hidden="true">
        <div className="detail-heading">
          <div className="loading-line loading-line-title" />
          <div className="loading-line loading-line-meta" />
        </div>
        <div className="detail-gallery">
          <div
            className="detail-gallery-grid"
            data-count="3"
            aria-hidden="true"
          >
            <div className="detail-gallery-tile loading-block" />
            <div className="detail-gallery-tile loading-block" />
            <div className="detail-gallery-tile loading-block" />
          </div>
        </div>
        <aside className="detail-offer">
          <div className="detail-contact">
            <div className="loading-line loading-line-short" />
            <div className="loading-line loading-line-price" />
            <div className="loading-line" />
            <div className="loading-line loading-line-short" />
          </div>
        </aside>
        <div className="detail-content">
          <div className="detail-section loading-block" />
          <div className="detail-section loading-block" />
        </div>
      </div>
    </article>
  );
}
