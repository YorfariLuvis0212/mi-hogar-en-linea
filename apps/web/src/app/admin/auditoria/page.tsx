import { Search } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatDateTime } from "@/lib/format";
import {
  auditActionLabels,
  loadAuditLog,
} from "@/modules/admin/users";
import { requireRole } from "@/modules/identity/session";

export const metadata: Metadata = { title: "Auditoría · Administración" };

export default async function AuditPage({
  searchParams,
}: PageProps<"/admin/auditoria">) {
  await requireRole("ADMIN");
  const audit = await loadAuditLog(await searchParams);

  return (
    <div className="admin-workspace">
      <header className="dash-page-head admin-page-head">
        <div>
          <h1>Auditoría</h1>
          <p>
            Últimas decisiones sensibles registradas por el equipo de
            administración.
          </p>
        </div>
      </header>

      <section className="admin-card" aria-label="Registro de auditoría">
        <form
          action="/admin/auditoria"
          method="get"
          className="admin-filter"
          role="search"
          aria-label="Buscar en la auditoría"
        >
          <div className="admin-field">
            <label className="sr-only" htmlFor="audit-query">
              Buscar por acción, entidad o responsable
            </label>
            <Input
              id="audit-query"
              name="q"
              type="search"
              maxLength={100}
              defaultValue={audit.q}
              placeholder="Acción, entidad o responsable"
            />
          </div>
          <Button type="submit" className="admin-filter-submit">
            <Search size={16} aria-hidden="true" /> Buscar
          </Button>
        </form>

        <div className="admin-result-bar">
          <p>{audit.rows.length} registros recientes</p>
          {audit.q ? (
            <Link href="/admin/auditoria" className="admin-card-link">
              Limpiar búsqueda
            </Link>
          ) : null}
        </div>

        {audit.rows.length === 0 ? (
          <p className="admin-empty">
            No hay registros que coincidan con la búsqueda.
          </p>
        ) : (
          <table className="admin-table admin-audit-table" aria-label="Auditoría">
            <thead>
              <tr>
                <th scope="col">Acción</th>
                <th scope="col">Responsable</th>
                <th scope="col">Fecha</th>
              </tr>
            </thead>
            <tbody>
              {audit.rows.map((entry) => (
                <tr key={entry.id}>
                  <td>
                    <span className="admin-row-title">
                      {auditActionLabels[entry.action] ?? entry.action}
                    </span>
                    <span className="admin-row-secondary">
                      {entry.entityLabel}
                      {entry.target ? ` · ${entry.target}` : ""}
                    </span>
                    {entry.note ? (
                      <span className="admin-row-secondary">{entry.note}</span>
                    ) : null}
                    <time
                      className="admin-mobile-date"
                      dateTime={entry.createdAt.toISOString()}
                    >
                      {formatDateTime(entry.createdAt)}
                    </time>
                  </td>
                  <td>{entry.actor ?? "Sistema"}</td>
                  <td>
                    <time dateTime={entry.createdAt.toISOString()}>
                      {formatDateTime(entry.createdAt)}
                    </time>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}
