import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";

import { DashboardMobileNav } from "@/components/layout/dashboard-mobile-nav";
import { PanelNav } from "@/components/layout/panel-nav";
import { UserMenu } from "@/components/layout/user-menu";
import { Wordmark } from "@/components/layout/wordmark";
import { verifiedPhoto } from "@/lib/verified-media";
import { SignOutButton } from "@/modules/identity/sign-out-button";
import type { SessionUser } from "@/modules/identity/session";

export function DashboardShell({
  user,
  isAdmin,
  mode,
  children,
}: {
  user: SessionUser;
  isAdmin: boolean;
  mode: "panel" | "admin";
  children: ReactNode;
}) {
  return (
    <div className="dash-shell">
      <aside className="dash-sidebar">
        <div className="dash-sidebar-head">
          <Wordmark />
        </div>
        <PanelNav isAdmin={isAdmin} />
        <div className="dash-sidebar-foot">
          <Link className="dash-exit" href="/">
            Ver sitio público <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
          <SignOutButton className="dash-signout" />
        </div>
      </aside>

      <div className="dash-main">
        <header className="dash-topbar">
          <div className="dash-topbar-start">
            <DashboardMobileNav isAdmin={isAdmin} />
            <div className="dash-topbar-brand">
              <Wordmark />
            </div>
            <p className="dash-topbar-context">
              {mode === "admin" ? "Administración" : "Mi panel"}
            </p>
          </div>
          <div className="dash-topbar-actions">
            <Link className="dash-topbar-site" href="/">
              Ir al sitio
              <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
            <UserMenu
              name={user.name}
              email={user.email}
              seed={user.id}
              photo={verifiedPhoto(user.image ?? null)?.src}
            />
          </div>
        </header>

        <div className="dash-content panel-page">{children}</div>
      </div>
    </div>
  );
}
