import type { Metadata } from "next";
import { AppAvatar } from "@/components/ui/app-avatar";
import { verifiedPhoto } from "@/lib/verified-media";

import { ProfileForm } from "@/modules/identity/profile-form";
import { requireSession } from "@/modules/identity/session";

export const metadata: Metadata = { title: "Perfil" };

export default async function ProfilePage() {
  const session = await requireSession();

  return (
    <div className="dash-stack">
      <header className="dash-page-head">
        <div>
          <p className="section-kicker">Cuenta</p>
          <h1>Mi perfil</h1>
          <p>Actualiza tus datos de contacto y la información de tu cuenta.</p>
        </div>
      </header>
      <div className="profile-content">
        <header className="profile-heading">
          <AppAvatar
            seed={session.user.id}
            label=""
            size={56}
            photo={verifiedPhoto(session.user.image ?? null)?.src}
          />
          <div>
            <h2 className="text-xl font-semibold tracking-tight">
              Datos de contacto
            </h2>
            <p className="text-muted-foreground text-sm">
              Tu nombre y teléfono solo se comparten cuando decides contactar.
            </p>
          </div>
        </header>
        <ProfileForm
          defaultName={session.user.name}
          defaultPhone={session.user.phone ?? ""}
          email={session.user.email}
        />
      </div>
    </div>
  );
}
