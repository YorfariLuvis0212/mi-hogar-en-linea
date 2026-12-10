import type { Metadata } from "next";
import { BadgeCheck, Clock3, Mail, ShieldCheck } from "lucide-react";

import { prisma } from "@mh/database";
import { ACCOUNT_INTENT_LABELS, ACCOUNT_TYPE_LABELS } from "@mh/contracts";

import { formatDate } from "@/lib/format";
import { verifiedPhoto } from "@/lib/verified-media";
import { ProfileForm } from "@/modules/identity/profile-form";
import { requireSession } from "@/modules/identity/session";

export const metadata: Metadata = { title: "Perfil" };

const statusLabels: Record<string, string> = {
  ACTIVE: "Activa",
  SUSPENDED: "Suspendida",
  DELETED: "Eliminada",
};

export default async function ProfilePage() {
  const { user } = await requireSession();
  const profile = await prisma.user.findUniqueOrThrow({
    where: { id: user.id },
    select: {
      accountType: true,
      intent: true,
      legalName: true,
      nit: true,
      companyAddress: true,
      bio: true,
      city: true,
      neighborhood: true,
      verifiedAt: true,
      status: true,
      termsAcceptedAt: true,
      createdAt: true,
    },
  });

  return (
    <div className="dash-stack">
      <header className="dash-page-head">
        <div>
          <h1>Mi perfil</h1>
          <p>
            Completa los datos con los que te verán las personas y el equipo de
            moderación.
          </p>
        </div>
      </header>
      <div className="profile-settings">
        <ProfileForm
          defaultName={user.name}
          defaultPhone={user.phone ?? ""}
          defaultAccountType={profile.accountType}
          defaultIntent={profile.intent}
          defaultLegalName={profile.legalName ?? ""}
          defaultNit={profile.nit ?? ""}
          defaultCompanyAddress={profile.companyAddress ?? ""}
          defaultBio={profile.bio ?? ""}
          defaultCity={profile.city ?? ""}
          defaultNeighborhood={profile.neighborhood ?? ""}
          currentPhoto={verifiedPhoto(user.image ?? null)?.src}
          seed={user.id}
          verified={Boolean(profile.verifiedAt)}
          verifiedLabel={
            profile.verifiedAt ? formatDate(profile.verifiedAt) : undefined
          }
        />
        <aside
          className="profile-account"
          aria-labelledby="profile-account-title"
        >
          <h2 id="profile-account-title">Cuenta</h2>
          <dl>
            <div>
              <dt>
                <Mail size={16} aria-hidden="true" /> Correo de acceso
              </dt>
              <dd>{user.email}</dd>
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
                  <Clock3 size={16} aria-hidden="true" /> Verificación en
                  revisión. Puedes seguir publicando mientras tanto.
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
      </div>
    </div>
  );
}
