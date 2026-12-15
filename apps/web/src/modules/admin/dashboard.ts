import { MODERATION_LABELS } from "@mh/contracts";
import { prisma, type ModerationStatus, type Prisma } from "@mh/database";

import { auditActionLabels, auditEntityLabels } from "./users";
import { loadAdminAnalytics, type AdminPeriod } from "./analytics";
import { loadAdminOverview } from "./queues";

const dayMs = 86_400_000;

const moderationOrder: ModerationStatus[] = [
  "PENDING_REVIEW",
  "APPROVED",
  "REJECTED",
  "ARCHIVED",
];

const moderationHref: Partial<Record<ModerationStatus, string>> = {
  PENDING_REVIEW: "/admin/publicaciones?estado=pendientes",
  APPROVED: "/admin/publicaciones?estado=publicadas",
  REJECTED: "/admin/publicaciones?estado=rechazadas",
  ARCHIVED: "/admin/publicaciones?estado=archivadas",
};

export type AdminModerationSlice = {
  status: ModerationStatus;
  label: string;
  total: number;
  href?: string;
};

export type AdminAuditEntry = {
  id: string;
  actionLabel: string;
  entityLabel: string;
  note: string | null;
  actor: string;
  createdAt: Date;
};

export type AdminDashboard = Awaited<ReturnType<typeof loadAdminDashboard>>;

function noteFrom(metadata: unknown) {
  if (!metadata || typeof metadata !== "object") return null;
  if (!("note" in metadata)) return null;
  const note = metadata.note;
  return typeof note === "string" && note.trim() ? note.trim() : null;
}

/**
 * Todo lo que necesita el resumen de administración en una sola lectura:
 * colas de trabajo, salud de la moderación, cuentas, motivos de reporte y las
 * últimas decisiones del equipo. No incluye métricas de vendedor.
 */
export async function loadAdminDashboard(days: AdminPeriod) {
  const openReportWhere: Prisma.ReportWhereInput = {
    status: { in: ["OPEN", "REVIEWING"] },
  };

  const [
    overview,
    analytics,
    moderationRows,
    oldestPending,
    oldestReport,
    people,
    agencies,
    verifiedAgencies,
    activeAccounts,
    reportReasons,
    resolvedReports,
    audits,
  ] = await Promise.all([
    loadAdminOverview(),
    loadAdminAnalytics(days),
    prisma.property.groupBy({
      by: ["moderationStatus"],
      _count: { id: true },
    }),
    prisma.property.findFirst({
      where: { moderationStatus: "PENDING_REVIEW" },
      orderBy: [{ createdAt: "asc" }, { id: "asc" }],
      select: { createdAt: true },
    }),
    prisma.report.findFirst({
      where: openReportWhere,
      orderBy: [{ createdAt: "asc" }, { id: "asc" }],
      select: { createdAt: true },
    }),
    prisma.user.count({
      where: { accountType: "PERSON", status: { not: "DELETED" } },
    }),
    prisma.user.count({
      where: { accountType: "AGENCY", status: { not: "DELETED" } },
    }),
    prisma.user.count({
      where: {
        accountType: "AGENCY",
        status: { not: "DELETED" },
        verifiedAt: { not: null },
      },
    }),
    prisma.user.count({ where: { status: "ACTIVE" } }),
    prisma.report.groupBy({
      by: ["reason"],
      where: openReportWhere,
      _count: { id: true },
      orderBy: [{ _count: { id: "desc" } }, { reason: "asc" }],
      take: 4,
    }),
    prisma.report.findMany({
      where: {
        status: "RESOLVED",
        updatedAt: { gte: new Date(Date.now() - days * dayMs) },
      },
      select: { createdAt: true, updatedAt: true },
    }),
    prisma.auditLog.findMany({
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      take: 6,
      select: {
        id: true,
        action: true,
        entity: true,
        metadata: true,
        createdAt: true,
        actor: { select: { name: true } },
      },
    }),
  ]);

  const moderationCount = new Map(
    moderationRows.map(({ moderationStatus, _count }) => [
      moderationStatus,
      _count.id,
    ]),
  );
  const moderation: AdminModerationSlice[] = moderationOrder.map((status) => ({
    status,
    label: MODERATION_LABELS[status],
    total: moderationCount.get(status) ?? 0,
    href: moderationHref[status],
  }));
  const moderationTotal = moderation.reduce((sum, row) => sum + row.total, 0);

  const resolutionTotal = resolvedReports.reduce(
    (sum, report) =>
      sum + (report.updatedAt.getTime() - report.createdAt.getTime()),
    0,
  );
  const averageResolutionDays = resolvedReports.length
    ? resolutionTotal / resolvedReports.length / dayMs
    : null;

  const entries: AdminAuditEntry[] = audits.map(
    ({ id, action, entity, metadata, createdAt, actor }) => ({
      id,
      actionLabel: auditActionLabels[action] ?? action,
      entityLabel: auditEntityLabels[entity] ?? entity,
      note: noteFrom(metadata),
      actor: actor?.name ?? "Sistema",
      createdAt,
    }),
  );

  return {
    overview,
    analytics,
    delay: {
      pendingSince: oldestPending?.createdAt ?? null,
      reportSince: oldestReport?.createdAt ?? null,
    },
    moderation: { rows: moderation, total: moderationTotal },
    accounts: {
      people,
      agencies,
      verifiedAgencies,
      pendingVerification: Math.max(0, agencies - verifiedAgencies),
      active: activeAccounts,
      suspended: overview.suspendedCount,
    },
    reportReasons: reportReasons.map(({ reason, _count }) => ({
      reason,
      total: _count.id,
    })),
    resolution: {
      resolved: resolvedReports.length,
      averageDays: averageResolutionDays,
      days,
    },
    audits: entries,
  };
}
