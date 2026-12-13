"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatDate } from "@/lib/format";
import { verifiedPhoto } from "@/lib/verified-media";
import { ProfileAccount } from "./profile-account";
import { ProfileForm } from "./profile-form";
import type { PanelProfile } from "./profile";
import type { SessionUser } from "./session";

export function ProfileDialog({
  user,
  profile,
}: {
  user: SessionUser;
  profile: PanelProfile;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const open = searchParams.get("perfil") === "1";

  function close() {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("perfil");
    const query = params.toString();
    router.push(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) close();
      }}
    >
      <DialogContent className="panel-dialog profile-dialog">
        <div className="panel-dialog-body">
          <header className="panel-dialog-head">
            <p className="panel-dialog-kicker">Tu cuenta</p>
            <DialogTitle className="panel-dialog-title">Mi perfil</DialogTitle>
            <DialogDescription>
              Actualiza tus datos, tu foto y la información con la que te verán las
              demás personas. Los cambios se guardan al confirmar.
            </DialogDescription>
          </header>
          <div className="profile-settings">
            <ProfileForm
              defaultName={user.name}
              email={user.email}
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
            <ProfileAccount email={user.email} profile={profile} />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
