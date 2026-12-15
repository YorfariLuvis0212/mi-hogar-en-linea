import { adminPeriods } from "@/modules/admin/analytics";
import { loadAdminDashboard } from "@/modules/admin/dashboard";
import { AdminDashboardView } from "@/modules/admin/dashboard-view";
import { requireRole } from "@/modules/identity/session";
import { first } from "@/modules/properties/public-search";

export default async function AdminPage({ searchParams }: PageProps<"/admin">) {
  await requireRole("ADMIN");
  const requested = first(await searchParams, "periodo");
  const days =
    adminPeriods.find((period) => String(period) === requested) ?? 30;
  const data = await loadAdminDashboard(days);

  return <AdminDashboardView data={data} days={days} />;
}
