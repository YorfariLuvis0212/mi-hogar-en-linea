import { canModerate } from "@mh/contracts";

import { DashboardShell } from "@/components/layout/dashboard-shell";
import { requireSession } from "@/modules/identity/session";

export default async function PanelLayout({ children }: LayoutProps<"/panel">) {
  const session = await requireSession();
  const isAdmin = canModerate(session.user.role);

  return (
    <DashboardShell
      user={session.user}
      isAdmin={isAdmin}
      mode="panel"
    >
      {children}
    </DashboardShell>
  );
}
