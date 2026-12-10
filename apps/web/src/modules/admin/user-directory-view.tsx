import { ArrowRight, BadgeCheck, Search, ShieldAlert } from "lucide-react";
import Link from "next/link";

import { ACCOUNT_TYPE_LABELS } from "@mh/contracts";

import { Pagination } from "@/components/pagination";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatDate } from "@/lib/format";
import { UserDetail } from "@/modules/admin/user-detail";
import { UserDialog } from "@/modules/admin/user-dialog";
import {
  ROLE_LABELS,
  STATUS_LABELS,
  userHref,
  userStatusOptions,
  userTypeOptions,
  type UserAdminDetail,
  type UserDirectory,
} from "@/modules/admin/users";

function statusTone(status: string) {
  if (status === "ACTIVE") return "positive";
  if (status === "SUSPENDED") return "negative";
  return "neutral";
}

export function UserDirectoryView({
  directory,
  detail,
  actorId,
  actorRole,
}: {
  directory: UserDirectory;
  detail: UserAdminDetail | null;
  actorId: string;
  actorRole: string;
}) {
  const base = "/admin/usuarios";
  const closeHref = userHref(base, {
    q: directory.q,
    status: directory.status,
    type: directory.type,
    page: directory.page,
  });
  const canChangeRole =
    actorRole === "SUPER_ADMIN" &&
    Boolean(detail) &&
    detail?.id !== actorId &&
    detail?.role !== "SUPER_ADMIN";

  return (
    <div className="admin-workspace">
      <header className="dash-page-head admin-page-head">
        <div>
          <h1>Usuarios</h1>
          <p>
            Revisa quién está registrado, verifica inmobiliarias y controla el
            acceso de las cuentas.
          </p>
        </div>
      </header>

      {directory.pendingAgencies > 0 ? (
        <p className="admin-note">
          <BadgeCheck size={17} aria-hidden="true" />
          <span>
            {directory.pendingAgencies}{" "}
            {directory.pendingAgencies === 1
              ? "inmobiliaria espera"
              : "inmobiliarias esperan"}{" "}
            verificación.{" "}
            <Link
              href={userHref(base, {
                status: directory.status,
                type: "por-verificar",
              })}
            >
              Revisarlas
            </Link>
          </span>
        </p>
      ) : null}

      <section className="admin-card" aria-label="Directorio de usuarios">
        <nav className="admin-queue-tabs" aria-label="Filtrar por estado">
          {userStatusOptions.map(({ value, label }) => (
            <Link
              key={value}
              href={userHref(base, {
                q: directory.q,
                status: value,
                type: directory.type,
              })}
              aria-current={directory.status === value ? "page" : undefined}
            >
              {label} <span>{directory.counts[value] ?? 0}</span>
            </Link>
          ))}
        </nav>

        <nav className="admin-type-tabs" aria-label="Filtrar por tipo de cuenta">
          {userTypeOptions.map(({ value, label }) => (
            <Link
              key={value}
              href={userHref(base, {
                q: directory.q,
                status: directory.status,
                type: value,
              })}
              aria-current={directory.type === value ? "page" : undefined}
            >
              {label}
            </Link>
          ))}
        </nav>

        <form
          action={base}
          method="get"
          key={`${directory.status}:${directory.type}:${directory.q}`}
          className="admin-filter"
          role="search"
          aria-label="Buscar usuarios"
        >
          <input type="hidden" name="estado" value={directory.status} />
          {directory.type !== "todas" ? (
            <input type="hidden" name="tipo" value={directory.type} />
          ) : null}
          <div className="admin-field">
            <label className="sr-only" htmlFor="admin-user-query">
              Buscar por nombre, correo, teléfono o NIT
            </label>
            <Input
              id="admin-user-query"
              name="q"
              type="search"
              maxLength={100}
              defaultValue={directory.q}
              placeholder="Nombre, correo, teléfono o NIT"
            />
          </div>
          <Button type="submit" className="admin-filter-submit">
            <Search size={16} aria-hidden="true" /> Buscar
          </Button>
        </form>

        <div className="admin-result-bar">
          <p>
            {directory.total}{" "}
            {directory.total === 1 ? "cuenta" : "cuentas"}
          </p>
          {directory.q ? (
            <Link
              href={userHref(base, {
                status: directory.status,
                type: directory.type,
              })}
              className="admin-card-link"
            >
              Limpiar búsqueda
            </Link>
          ) : null}
        </div>

        {directory.rows.length === 0 ? (
          <p className="admin-empty">
            {directory.q
              ? "No hay coincidencias con esa búsqueda."
              : "No hay cuentas con este filtro."}
          </p>
        ) : (
          <table className="admin-table admin-user-table" aria-label="Cuentas">
            <thead>
              <tr>
                <th scope="col">Cuenta</th>
                <th scope="col">Estado</th>
                <th scope="col">Registro</th>
              </tr>
            </thead>
            <tbody>
              {directory.rows.map((row) => {
                const agency = row.accountType === "AGENCY";
                return (
                  <tr key={row.id}>
                    <td>
                      <Link
                        className="admin-row-link"
                        href={userHref(base, {
                          q: directory.q,
                          status: directory.status,
                          type: directory.type,
                          page: directory.page,
                          userId: row.id,
                        })}
                      >
                        <span className="admin-row-title">{row.name}</span>
                        <ArrowRight size={14} aria-hidden="true" />
                      </Link>
                      <span className="admin-row-secondary">{row.email}</span>
                      <span className="admin-row-secondary">
                        {ACCOUNT_TYPE_LABELS[row.accountType]}
                        {agency && !row.verifiedAt
                          ? " · Verificación pendiente"
                          : ""}{" "}
                        · {row.properties}{" "}
                        {row.properties === 1 ? "inmueble" : "inmuebles"} ·{" "}
                        {row.conversations}{" "}
                        {row.conversations === 1
                          ? "conversación"
                          : "conversaciones"}
                      </span>
                      <time
                        className="admin-mobile-date"
                        dateTime={row.createdAt.toISOString()}
                      >
                        {formatDate(row.createdAt)}
                      </time>
                    </td>
                    <td>
                      <span
                        className="admin-status"
                        data-tone={statusTone(row.status)}
                      >
                        {STATUS_LABELS[row.status] ?? row.status}
                      </span>
                      {row.role !== "USER" ? (
                        <span className="admin-status admin-status-stack">
                          {ROLE_LABELS[row.role] ?? row.role}
                        </span>
                      ) : null}
                      {agency && !row.verifiedAt ? (
                        <span
                          className="admin-status admin-status-stack"
                          data-tone="pending"
                        >
                          Por verificar
                        </span>
                      ) : null}
                    </td>
                    <td>
                      <time dateTime={row.createdAt.toISOString()}>
                        {formatDate(row.createdAt)}
                      </time>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}

        {directory.pageCount > 1 ? (
          <div className="admin-pagination">
            <Pagination
              page={directory.page}
              pageCount={directory.pageCount}
              buildHref={(page) =>
                userHref(base, {
                  q: directory.q,
                  status: directory.status,
                  type: directory.type,
                  page,
                })
              }
            />
          </div>
        ) : null}
      </section>

      {directory.pendingAgencies > 0 ? (
        <p className="admin-hint">
          <ShieldAlert size={15} aria-hidden="true" /> Una cuenta verificada
          muestra la insignia en su perfil y en las fichas publicadas. Retira la
          verificación si los datos comerciales dejan de coincidir.
        </p>
      ) : null}

      {detail ? (
        <UserDialog open closeHref={closeHref} name={detail.name}>
          <UserDetail user={detail} canChangeRole={canChangeRole} />
        </UserDialog>
      ) : null}
    </div>
  );
}
