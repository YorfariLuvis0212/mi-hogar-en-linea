import { BadgeCheck, Clock3, Mail, ShieldCheck } from "lucide-react";

import { ACCOUNT_INTENT_LABELS, ACCOUNT_TYPE_LABELS } from "@mh/contracts";

import { formatDate } from "@/lib/format";
import type { PanelProfile } from "./profile";

const statusLabels: Record<string, string> = {
  ACTIVE: "Activa",
  SUSPENDED: "Suspendida",
  DELETED: "Eliminada",
};

export function ProfileAccount({
  email,
  profile,
}: {
  email: string;
  profile: PanelProfile;
}) {
  return (
    <aside className="profile-account" aria-labelledby="profile-account-title">
      <h2 id="profile-account-title">Cuenta</h2>
      <dl>
        <div>
          <dt>
            <Mail size={16} aria-hidden="true" /> Correo de acceso
          </dt>
          <dd>{email}</dd>
        </div>
        <div>
          <dt>Tipo de cuenta</dt>
          <dd>{ACCOUNT_TYPE_LABELS[profile.accountType]}</dd>
        </div>
        <div>
          <dt>Intención</dt>
          <dd>{ACCOUNT_INTENT_LABELS[profile.intent]}</dd>
        </div>
        <div>
          <dt>Estado</dt>
          <dd>{statusLabels[profile.status] ?? profile.status}</dd>
        </div>
        <div>
          <dt>Miembro desde</dt>
          <dd>
            <time dateTime={profile.createdAt.toISOString()}>
              {formatDate(profile.createdAt)}
            </time>
          </dd>
        </div>
      </dl>
      {profile.accountType === "AGENCY" ? (
        <p className="profile-verification-state">
          {profile.verifiedAt ? (
            <>
              <BadgeCheck size={16} aria-hidden="true" /> Inmobiliaria
              verificada el {formatDate(profile.verifiedAt)}.
            </>
          ) : (
            <>
              <Clock3 size={16} aria-hidden="true" /> Verificación en revisión.
              Puedes seguir publicando mientras tanto.
            </>
          )}
        </p>
      ) : (
        <p>
          <ShieldCheck size={16} aria-hidden="true" /> Tus datos de contacto
          solo se comparten cuando decides escribir a un anunciante.
        </p>
      )}
      {profile.termsAcceptedAt ? (
        <p>
          <ShieldCheck size={16} aria-hidden="true" /> Términos y política de
          datos aceptados el {formatDate(profile.termsAcceptedAt)}.
        </p>
      ) : null}
    </aside>
  );
}
