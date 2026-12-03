import { canModerate } from "@mh/contracts";

import { DashboardShell } from "@/components/layout/dashboard-shell";
import { requireRole } from "@/modules/identity/session";

export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  const session = await requireRole("ADMIN");

  return (
    <DashboardShell
      user={session.user}
      isAdmin={canModerate(session.user.role)}
      mode="admin"
    >
      {children}
    </DashboardShell>
  );
}
