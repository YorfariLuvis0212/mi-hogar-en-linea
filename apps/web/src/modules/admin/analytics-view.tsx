import {
  ArrowDownRight,
  ArrowUpRight,
  Building2,
  CalendarClock,
  Flag,
  Minus,
  UsersRound,
} from "lucide-react";

import { type loadAdminAnalytics } from "./analytics";

type Analytics = Awaited<ReturnType<typeof loadAdminAnalytics>>;
const number = new Intl.NumberFormat("es-CO");
const icons = {
  accounts: UsersRound,
  publications: Building2,
  visits: CalendarClock,
  reports: Flag,
};

export function AdminPeriodMetrics({ metrics }: Pick<Analytics, "metrics">) {
  return (
    <section className="admin-metric-section" aria-labelledby="period-metrics">
      <header className="admin-section-heading">
        <h2 id="period-metrics">Indicadores del periodo</h2>
        <p>Variación frente al periodo anterior de igual duración.</p>
      </header>
      <dl className="admin-period-metrics">
        {metrics.map(({ kind, label, total, previous, change }) => {
          const Icon = icons[kind];
          const direction = change > 0 ? "up" : change < 0 ? "down" : "flat";
          const Arrow =
            direction === "up"
              ? ArrowUpRight
              : direction === "down"
                ? ArrowDownRight
                : Minus;
          const percent =
            previous > 0
              ? Math.round((Math.abs(change) / previous) * 100)
              : null;
          const amount = number.format(Math.abs(change));
          return (
            <div key={kind} className="admin-period-metric">
              <dt>
                <Icon size={16} aria-hidden="true" /> {label}
              </dt>
              <dd>
                <strong>{number.format(total)}</strong>
                <span
                  className="admin-metric-change"
                  data-direction={direction}
                >
                  <Arrow size={14} aria-hidden="true" />
                  {change === 0
                    ? "Sin variación"
                    : (change > 0 ? "+" : "−") + amount}
                  {change !== 0 && percent !== null ? ` (${percent} %)` : ""}
                  <span className="sr-only"> frente al periodo anterior</span>
                </span>
              </dd>
            </div>
          );
        })}
      </dl>
    </section>
  );
}

export function AdminActivity({
  metrics,
  buckets,
}: Pick<Analytics, "metrics" | "buckets">) {
  const largest = Math.max(1, ...buckets.flatMap(({ values }) => values));
  const hasActivity = metrics.some(({ total }) => total > 0);
  const totals = metrics
    .map(({ label, total }) => `${label}: ${number.format(total)}`)
    .join(", ");
  const first = buckets[0]?.range ?? "";
  const last = buckets[buckets.length - 1]?.range ?? "";
  return (
    <section
      className="admin-card admin-activity"
      aria-labelledby="admin-activity-title"
    >
      <header className="admin-card-head">
        <h2 id="admin-activity-title">Evolución de la actividad</h2>
      </header>
      {hasActivity ? (
        <>
          <div className="admin-chart">
            <div
              className="admin-chart-plot"
              role="img"
              aria-label={`Evolución entre ${first} y ${last}. Totales del periodo: ${totals}. Las cifras por fecha están en la tabla siguiente.`}
            >
              <div className="admin-chart-axis" aria-hidden="true">
                <span>{number.format(largest)}</span>
                <span>0</span>
              </div>
              <div
                className="admin-chart-grid"
                aria-hidden="true"
                style={{
                  gridTemplateColumns: `repeat(${buckets.length}, minmax(0, 1fr))`,
                }}
              >
                {buckets.map((bucket) => (
                  <div className="admin-chart-group" key={bucket.key}>
                    <div className="admin-chart-bars">
                      {[25, 50, 75].map((position) => (
                        <span
                          className="admin-chart-rule"
                          key={position}
                          style={{ top: `${position}%` }}
                        />
                      ))}
                      {bucket.values.map((value, index) => (
                        <span
                          className="admin-chart-bar"
                          key={metrics[index].kind}
                          data-series={metrics[index].kind}
                          data-tip={`${bucket.range} · ${metrics[index].label} · ${number.format(value)}`}
                          style={{
                            height: value
                              ? `max(3px, ${(value / largest) * 100}%)`
                              : 0,
                          }}
                        />
                      ))}
                    </div>
                    <span>{bucket.label}</span>
                  </div>
                ))}
              </div>
            </div>
            <ul className="admin-chart-legend">
              {metrics.map(({ kind, label }) => (
                <li key={kind}>
                  <i data-series={kind} />
                  {label}
                </li>
              ))}
            </ul>
          </div>
          <details className="admin-chart-data">
            <summary>Ver cifras por fecha</summary>
            <div
              className="admin-chart-table"
              tabIndex={0}
              role="region"
              aria-label="Cifras de actividad por fecha"
            >
              <table>
                <thead>
                  <tr>
                    <th scope="col">Fecha</th>
                    {metrics.map(({ kind, label }) => (
                      <th key={kind} scope="col">
                        {label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {buckets.map(({ key, range, values }) => (
                    <tr key={key}>
                      <th scope="row">{range}</th>
                      {values.map((value, index) => (
                        <td key={metrics[index].kind}>
                          {number.format(value)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        </>
      ) : (
        <p className="admin-empty">Todavía no hay actividad en este periodo.</p>
      )}
    </section>
  );
}

export function AdminNeighborhoods({
  neighborhoods,
  visible,
}: Pick<Analytics, "neighborhoods" | "visible">) {
  const largest = neighborhoods[0]?._count.id ?? 1;
  return (
    <section
      className="admin-card admin-neighborhoods"
      aria-labelledby="admin-neighborhoods-title"
    >
      <header className="admin-card-head">
        <h2 id="admin-neighborhoods-title">Oferta por barrio</h2>
      </header>
      {neighborhoods.length ? (
        <>
          <p className="admin-neighborhoods-note">
            {number.format(visible)} viviendas visibles en total.
          </p>
          <ul>
            {neighborhoods.map(({ city, neighborhood, _count }) => (
              <li key={city + ":" + neighborhood}>
                <div>
                  <span>
                    {neighborhood} <small>{city}</small>
                  </span>
                  <strong>{number.format(_count.id)}</strong>
                </div>
                <span className="admin-neighborhood-track" aria-hidden="true">
                  <i style={{ width: `${(_count.id / largest) * 100}%` }} />
                </span>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p className="admin-empty">
          Aún no hay viviendas visibles en el catálogo.
        </p>
      )}
    </section>
  );
}
