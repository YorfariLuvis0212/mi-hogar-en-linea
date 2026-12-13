import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { Suspense, type ReactNode } from "react";

import { DashboardMobileNav } from "@/components/layout/dashboard-mobile-nav";
import { NotificationBell } from "@/components/layout/notification-bell";
import { PanelNav } from "@/components/layout/panel-nav";
import { UserMenu } from "@/components/layout/user-menu";
import { Wordmark } from "@/components/layout/wordmark";
import { verifiedPhoto } from "@/lib/verified-media";
import { ProfileDialog } from "@/modules/identity/profile-dialog";
import type { PanelProfile } from "@/modules/identity/profile";
import { SignOutButton } from "@/modules/identity/sign-out-button";
import type { SessionUser } from "@/modules/identity/session";

export function DashboardShell({
  user,
  isAdmin,
  mode,
  profile,
  children,
}: {
  user: SessionUser;
  isAdmin: boolean;
  mode: "panel" | "admin";
  profile?: PanelProfile;
  children: ReactNode;
}) {
  const adminMode = mode === "admin";

  return (
    <div className="dash-shell" data-mode={mode}>
      <aside className="dash-sidebar">
        <div className="dash-sidebar-head">
          <Wordmark />
        </div>
        <PanelNav isAdmin={isAdmin} mode={mode} />
        <div className="dash-sidebar-foot">
          <Link className="dash-exit" href={adminMode ? "/panel" : "/"}>
            {adminMode ? (
              <>
                <ArrowLeft size={16} aria-hidden="true" /> Mi panel
              </>
            ) : (
              <>
                Ver sitio público <ArrowUpRight size={16} aria-hidden="true" />
              </>
            )}
          </Link>
          <SignOutButton className="dash-signout" />
        </div>
      </aside>

      <div className="dash-main">
        <header className="dash-topbar">
          <div className="dash-topbar-start">
            <DashboardMobileNav isAdmin={isAdmin} mode={mode} />
            <div className="dash-topbar-brand">
              <Wordmark />
            </div>
            <p className="dash-topbar-context">
              {adminMode ? "Administración" : "Mi panel"}
            </p>
          </div>
          <div className="dash-topbar-actions">
            {!adminMode && (
              <Link className="dash-topbar-site" href="/">
                Ir al sitio
                <ArrowUpRight size={15} aria-hidden="true" />
              </Link>
            )}
            <NotificationBell userId={user.id} />
            <UserMenu
              name={user.name}
              email={user.email}
              seed={user.id}
              photo={verifiedPhoto(user.image ?? null)?.src}
              profileInPlace={!adminMode && Boolean(profile)}
            />
          </div>
        </header>

        <div id="contenido" tabIndex={-1} className="dash-content panel-page">
          {children}
        </div>
      </div>
      {!adminMode && profile ? (
        <Suspense fallback={null}>
          <ProfileDialog user={user} profile={profile} />
        </Suspense>
      ) : null}
    </div>
  );
}
