import type { Metadata } from "next";
import { Mail, ShieldCheck } from "lucide-react";

import { verifiedPhoto } from "@/lib/verified-media";
import { ProfileForm } from "@/modules/identity/profile-form";
import { requireSession } from "@/modules/identity/session";

export const metadata: Metadata = { title: "Perfil" };

export default async function ProfilePage() {
  const { user } = await requireSession();

  return (
    <div className="dash-stack">
      <header className="dash-page-head">
        <div>
          <h1>Mi perfil</h1>
          <p>Personaliza cómo apareces en Mi Hogar en Línea.</p>
        </div>
      </header>
      <div className="profile-settings">
        <ProfileForm
          defaultName={user.name}
          defaultPhone={user.phone ?? ""}
          currentPhoto={verifiedPhoto(user.image ?? null)?.src}
          seed={user.id}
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
          </dl>
          <p>
            <ShieldCheck size={16} aria-hidden="true" /> El correo y el teléfono
            se guardan en tu cuenta.
          </p>
        </aside>
      </div>
    </div>
  );
}
