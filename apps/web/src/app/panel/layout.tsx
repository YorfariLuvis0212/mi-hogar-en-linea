import { canModerate } from "@mh/contracts";

import { DashboardShell } from "@/components/layout/dashboard-shell";
import { getPanelProfile } from "@/modules/identity/profile";
import { requireSession } from "@/modules/identity/session";

export default async function PanelLayout({ children }: LayoutProps<"/panel">) {
  const session = await requireSession();
  const profile = await getPanelProfile(session.user.id);
  const isAdmin = canModerate(session.user.role);

  return (
    <DashboardShell
      user={session.user}
      isAdmin={isAdmin}
      mode="panel"
      profile={profile}
    >
      {children}
    </DashboardShell>
  );
}
