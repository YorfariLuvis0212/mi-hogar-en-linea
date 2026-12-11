import { ArrowRight, ArrowUpRight, Search } from "lucide-react";
import Link from "next/link";

import { Pagination } from "@/components/pagination";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatDate } from "@/lib/format";
import {
  queueHref,
  reviewHref,
  type QueueBase,
  type QueueRow,
  type ReviewParam,
} from "./queues";

export function QueueTable({
  rows,
  subject,
  date,
  empty,
  href,
  openParam,
  q = "",
  status,
  page,
}: {
  rows: QueueRow[];
  subject: string;
  date: string;
  empty: string;
  href: QueueBase;
  openParam: ReviewParam;
  q?: string;
  status?: string;
  page?: number;
}) {
  if (!rows.length) return <p className="admin-empty">{empty}</p>;

  return (
    <table className="admin-table" aria-label={subject}>
      <thead>
        <tr>
          <th scope="col">{subject}</th>
          <th scope="col">Estado</th>
          <th scope="col">{date}</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.id}>
            <td>
              <Link
                className="admin-row-link"
                href={reviewHref(
                  href,
                  { q, status, page },
                  openParam,
                  row.id,
                )}
              >
                <span className="admin-row-title">{row.title}</span>
                <ArrowRight size={14} aria-hidden="true" />
              </Link>
              <span className="admin-row-secondary">{row.subtitle}</span>
              <time
                className="admin-mobile-date"
                dateTime={row.date.toISOString()}
              >
                {formatDate(row.date)}
              </time>
            </td>
            <td>
              <span className="admin-status" data-tone={row.tone}>
                {row.status}
              </span>
            </td>
            <td>
              <time dateTime={row.date.toISOString()}>
                {formatDate(row.date)}
              </time>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function QueueSummary({
  title,
  href,
  openParam,
  rows,
  subject,
  date,
  empty,
}: {
  title: string;
  href: QueueBase;
  openParam: ReviewParam;
  rows: QueueRow[];
  subject: string;
  date: string;
  empty: string;
}) {
  return (
    <section className="admin-card" aria-label={title}>
      <header className="admin-card-head">
        <h2>{title}</h2>
        <Link href={href} className="admin-card-link">
          Ver bandeja <ArrowUpRight size={15} aria-hidden="true" />
        </Link>
      </header>
      <QueueTable
        href={href}
        openParam={openParam}
        rows={rows}
        subject={subject}
        date={date}
        empty={empty}
      />
    </section>
  );
}

type Queue = {
  rows: QueueRow[];
  q: string;
  status: string;
  total: number;
  page: number;
  pageCount: number;
  counts: Record<string, number>;
};

export function QueueView({
  title,
  description,
  options,
  href,
  openParam,
  searchHint,
  date,
  empty,
  queue,
}: {
  title: string;
  description: string;
  options: { value: string; label: string }[];
  href: QueueBase;
  openParam: ReviewParam;
  searchHint: string;
  date: string;
  empty: string;
  queue: Queue;
}) {
  return (
    <div className="admin-workspace">
      <header className="dash-page-head admin-page-head">
        <div>
          <h1>{title}</h1>
          <p>{description}</p>
        </div>
      </header>
      <section
        className="admin-card"
        aria-label={`Bandeja de ${title.toLowerCase()}`}
      >
        <nav className="admin-queue-tabs" aria-label="Filtrar por estado">
          {options.map(({ value, label }) => (
            <Link
              key={value}
              href={queueHref(href, { q: queue.q, status: value })}
              aria-current={queue.status === value ? "page" : undefined}
            >
              {label} <span>{queue.counts[value] ?? 0}</span>
            </Link>
          ))}
        </nav>
        <form
          action={href}
          method="get"
          key={`${queue.status}:${queue.q}`}
          className="admin-filter"
          role="search"
          aria-label={`Buscar en ${title.toLowerCase()}`}
        >
          <input type="hidden" name="estado" value={queue.status} />
          <div className="admin-field">
            <label className="sr-only" htmlFor="admin-query">
              Buscar en la bandeja
            </label>
            <Input
              id="admin-query"
              name="q"
              type="search"
              maxLength={100}
              defaultValue={queue.q}
              placeholder={searchHint}
            />
          </div>
          <Button type="submit" className="admin-filter-submit">
            <Search size={16} aria-hidden="true" /> Buscar
          </Button>
        </form>
        <div className="admin-result-bar">
          <p>
            {queue.total} {queue.total === 1 ? "resultado" : "resultados"}
          </p>
          {queue.q && (
            <Link
              href={queueHref(href, { status: queue.status })}
              className="admin-card-link"
            >
              Limpiar búsqueda
            </Link>
          )}
        </div>
        <QueueTable
          href={href}
          openParam={openParam}
          rows={queue.rows}
          subject={title}
          date={date}
          status={queue.status}
          q={queue.q}
          page={queue.page}
          empty={queue.q ? "No hay coincidencias con esa búsqueda." : empty}
        />
        {queue.pageCount > 1 && (
          <div className="admin-pagination">
            <Pagination
              page={queue.page}
              pageCount={queue.pageCount}
              buildHref={(page) =>
                queueHref(href, { q: queue.q, status: queue.status, page })
              }
            />
          </div>
        )}
      </section>
    </div>
  );
}
