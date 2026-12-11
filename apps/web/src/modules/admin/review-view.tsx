import { History } from "lucide-react";

import { formatDateTime } from "@/lib/format";
import type { getReviewHistory } from "./review";

export function ReviewHistory({
  rows,
}: {
  rows: Awaited<ReturnType<typeof getReviewHistory>>;
}) {
  return (
    <section
      className="admin-card admin-review-history"
      aria-labelledby="review-history-title"
    >
      <h2 id="review-history-title">
        <History size={17} aria-hidden="true" /> Historial de decisiones
      </h2>
      {rows.length ? (
        <ol>
          {rows.map((row) => (
            <li key={row.id}>
              <strong>{row.label}</strong>
              <div>
                {row.actor && <span>{row.actor} · </span>}
                <time dateTime={row.date.toISOString()}>
                  {formatDateTime(row.date)}
                </time>
              </div>
              {row.note && <p>{row.note}</p>}
            </li>
          ))}
        </ol>
      ) : (
        <p>Aún no hay decisiones registradas.</p>
      )}
    </section>
  );
}
