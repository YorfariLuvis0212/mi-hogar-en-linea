import {
  BadgeCheck,
  Building2,
  CalendarDays,
  Clock3,
  FileText,
  Flag,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  ShieldAlert,
  Users,
} from "lucide-react";
import Link from "next/link";

import {
  ACCOUNT_INTENT_LABELS,
  AVAILABILITY_LABELS,
  MODERATION_LABELS,
} from "@mh/contracts";

import { AppAvatar } from "@/components/ui/app-avatar";
import { formatCurrency, formatDate, formatDateTime } from "@/lib/format";
import { verifiedPhoto } from "@/lib/verified-media";
import { UserActionsPanel } from "@/modules/admin/user-actions-panel";
import {
  auditActionLabels,
  ROLE_LABELS,
  STATUS_LABELS,
  type UserAdminDetail,
} from "@/modules/admin/users";

function Fact({
  icon,
  label,
  children,
}: {
  icon: React.ReactNode;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <dt>
        {icon}
        {label}
      </dt>
      <dd>{children}</dd>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="admin-user-stat">
      <strong>{value}</strong>
      <span>{label}</span>
    </div>
  );
}

export function UserDetail({
  user,
  canChangeRole,
}: {
  user: UserAdminDetail;
  canChangeRole: boolean;
}) {
  const agency = user.accountType === "AGENCY";
  const statusTone =
    user.status === "ACTIVE"
      ? "positive"
      : user.status === "SUSPENDED"
        ? "negative"
        : "neutral";

  return (
    <article className="admin-user-detail">
      <header className="admin-user-head">
        <AppAvatar
          seed={user.id}
          name={user.name}
          label={user.name}
          photo={verifiedPhoto(user.image)?.src}
          size={56}
        />
        <div className="admin-user-identity">
          <p className="admin-user-kicker">
            {agency ? "Inmobiliaria" : "Persona"} ·{" "}
            {ACCOUNT_INTENT_LABELS[user.intent]}
          </p>
          <h2>{user.name}</h2>
          <p>{user.email}</p>
        </div>
        <div className="admin-user-badges">
          <span className="admin-status" data-tone={statusTone}>
            {STATUS_LABELS[user.status] ?? user.status}
          </span>
          <span className="admin-status">{ROLE_LABELS[user.role] ?? user.role}</span>
          {agency ? (
            <span
              className="admin-status"
              data-tone={user.verifiedAt ? "positive" : "pending"}
            >
              {user.verifiedAt ? "Verificada" : "Por verificar"}
            </span>
          ) : null}
        </div>
      </header>

      {user.statusReason ? (
        <p className="admin-user-alert">
          <ShieldAlert size={16} aria-hidden="true" />
          <span>
            <strong>Motivo de la suspensión:</strong> {user.statusReason}
          </span>
        </p>
      ) : null}

      <dl className="admin-user-facts">
        <Fact icon={<Phone size={15} aria-hidden="true" />} label="Teléfono">
          {user.phone || "Sin registrar"}
        </Fact>
        <Fact icon={<MapPin size={15} aria-hidden="true" />} label="Ubicación">
          {[user.neighborhood, user.city].filter(Boolean).join(", ") ||
            "Sin registrar"}
        </Fact>
        <Fact
          icon={<CalendarDays size={15} aria-hidden="true" />}
          label="Registro"
        >
          <time dateTime={user.createdAt.toISOString()}>
            {formatDate(user.createdAt)}
          </time>
        </Fact>
        <Fact icon={<Clock3 size={15} aria-hidden="true" />} label="Última sesión">
          {user.sessions[0]
            ? formatDateTime(user.sessions[0].updatedAt)
            : "Sin sesiones"}
        </Fact>
        {agency ? (
          <>
            <Fact
              icon={<Building2 size={15} aria-hidden="true" />}
              label="Razón social"
            >
              {user.legalName || "Sin registrar"}
            </Fact>
            <Fact icon={<FileText size={15} aria-hidden="true" />} label="NIT">
              {user.nit || "Sin registrar"}
            </Fact>
            <Fact
              icon={<MapPin size={15} aria-hidden="true" />}
              label="Dirección comercial"
            >
              {user.companyAddress || "Sin registrar"}
            </Fact>
            <Fact
              icon={<BadgeCheck size={15} aria-hidden="true" />}
              label="Verificada"
            >
              {user.verifiedAt ? formatDate(user.verifiedAt) : "Pendiente"}
            </Fact>
          </>
        ) : null}
        <Fact icon={<Mail size={15} aria-hidden="true" />} label="Términos">
          {user.termsAcceptedAt
            ? `Aceptados el ${formatDate(user.termsAcceptedAt)}`
            : "Sin registro"}
        </Fact>
      </dl>

      {user.bio ? (
        <section className="admin-user-bio" aria-labelledby="user-bio-title">
          <h4 id="user-bio-title">Presentación</h4>
          <p>{user.bio}</p>
        </section>
      ) : null}

      <section className="admin-user-section" aria-labelledby="user-activity-title">
        <h4 id="user-activity-title">Actividad</h4>
        <div className="admin-user-stats">
          <Stat label="Inmuebles" value={user.counts.properties} />
          <Stat label="Conversaciones" value={user.counts.conversations} />
          <Stat
            label="Visitas recibidas"
            value={user.counts.visitsReceived}
          />
          <Stat label="Visitas solicitadas" value={user.counts.visitsRequested} />
          <Stat label="Reportes enviados" value={user.counts.reportsFiled} />
          <Stat label="Arrendamientos" value={user.counts.leases} />
        </div>
      </section>

      {user.properties.length > 0 ? (
        <section className="admin-user-section" aria-labelledby="user-properties-title">
          <h4 id="user-properties-title">Últimas publicaciones</h4>
          <ul className="admin-user-list">
            {user.properties.map((property) => (
              <li key={property.id}>
                <Link
                  href={`/admin/publicaciones?publicacion=${encodeURIComponent(property.id)}`}
                >
                  <span>{property.title}</span>
                  <span className="admin-row-secondary">
                    {MODERATION_LABELS[property.moderationStatus]} ·{" "}
                    {AVAILABILITY_LABELS[property.availability]} ·{" "}
                    {formatDate(property.updatedAt)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {user.leasesAsTenant[0] ? (
        <section className="admin-user-section" aria-labelledby="user-lease-title">
          <h4 id="user-lease-title">Arrendamiento activo como inquilino</h4>
          <p className="admin-user-inline">
            {user.leasesAsTenant[0].property.title} ·{" "}
            {formatCurrency(user.leasesAsTenant[0].monthlyRent.toString())} desde{" "}
            {formatDate(user.leasesAsTenant[0].startDate)}
          </p>
        </section>
      ) : null}

      {user.leasesAsOwner[0] ? (
        <section className="admin-user-section" aria-labelledby="user-lease-owner-title">
          <h4 id="user-lease-owner-title">Arrendamiento activo como propietario</h4>
          <p className="admin-user-inline">
            {user.leasesAsOwner[0].property.title} ·{" "}
            {user.leasesAsOwner[0].tenant.name} ·{" "}
            {formatCurrency(user.leasesAsOwner[0].monthlyRent.toString())} desde{" "}
            {formatDate(user.leasesAsOwner[0].startDate)}
          </p>
        </section>
      ) : null}

      <section className="admin-user-section" aria-labelledby="user-audit-title">
        <h4 id="user-audit-title">Historial administrativo</h4>
        {user.audit.length === 0 ? (
          <p className="admin-row-secondary">
            Todavía no hay decisiones registradas sobre esta cuenta.
          </p>
        ) : (
          <ol className="admin-user-timeline">
            {user.audit.map((entry) => {
              const note =
                entry.metadata &&
                typeof entry.metadata === "object" &&
                !Array.isArray(entry.metadata) &&
                typeof entry.metadata.note === "string"
                  ? entry.metadata.note
                  : null;
              return (
                <li key={entry.id}>
                  <p>
                    <strong>
                      {auditActionLabels[entry.action] ?? entry.action}
                    </strong>
                    <time dateTime={entry.createdAt.toISOString()}>
                      {formatDateTime(entry.createdAt)}
                    </time>
                  </p>
                  <p className="admin-row-secondary">
                    {entry.actor?.name ?? "Sistema"}
                    {note ? ` · ${note}` : ""}
                  </p>
                </li>
              );
            })}
          </ol>
        )}
      </section>

      <UserActionsPanel
        userId={user.id}
        version={user.updatedAt.toISOString()}
        status={user.status}
        role={user.role}
        accountType={user.accountType}
        verified={Boolean(user.verifiedAt)}
        canChangeRole={canChangeRole}
      />

      <footer className="admin-user-footer">
        <span>
          <MessageSquare size={15} aria-hidden="true" />{" "}
          {user.unreadNotifications} notificaciones sin leer
        </span>
        <span>
          <Flag size={15} aria-hidden="true" /> {user.counts.reportsFiled}{" "}
          reportes enviados
        </span>
        <span>
          <Users size={15} aria-hidden="true" /> {user.counts.conversations}{" "}
          conversaciones
        </span>
      </footer>
    </article>
  );
}
