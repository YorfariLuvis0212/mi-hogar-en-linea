import type { Metadata } from "next";

import { DashboardShell } from "@/components/layout/dashboard-shell";
import { requireRole } from "@/modules/identity/session";
import "../admin.css";

export const metadata: Metadata = {
  title: "Administración",
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  const session = await requireRole("ADMIN");

  return (
    <DashboardShell user={session.user} isAdmin mode="admin">
      {children}
    </DashboardShell>
  );
}
