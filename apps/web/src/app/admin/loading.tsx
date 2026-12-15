export default function Loading() {
  return (
    <div className="admin-workspace" role="status">
      <p className="loading-title">Cargando administración…</p>
      <div className="admin-metrics" aria-hidden="true">
        {[0, 1, 2, 3].map((block) => (
          <div key={block} className="loading-block" />
        ))}
      </div>
      <div className="admin-overview" aria-hidden="true">
        <div className="loading-block" />
        <div className="loading-block" />
      </div>
    </div>
  );
}
