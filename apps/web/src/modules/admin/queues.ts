import { MODERATION_LABELS } from "@mh/contracts";
import {
  prisma,
  type ModerationStatus,
  type Prisma,
  type ReportStatus,
} from "@mh/database";

import { first, type SearchParams } from "@/modules/properties/public-search";
import { reportLabels, reportTargetLabels } from "./review-options";

const PAGE_SIZE = 12;

export const publicationOptions = [
  { value: "pendientes", label: "Pendientes", statuses: ["PENDING_REVIEW"] },
  { value: "publicadas", label: "Aprobadas", statuses: ["APPROVED"] },
  { value: "rechazadas", label: "Rechazadas", statuses: ["REJECTED"] },
  { value: "archivadas", label: "Archivadas", statuses: ["ARCHIVED"] },
  { value: "todas", label: "Todas", statuses: [] },
] satisfies { value: string; label: string; statuses: ModerationStatus[] }[];

export const reportOptions = [
  { value: "abiertos", label: "Por resolver", statuses: ["OPEN", "REVIEWING"] },
  { value: "resueltos", label: "Resueltos", statuses: ["RESOLVED"] },
  { value: "descartados", label: "Descartados", statuses: ["DISMISSED"] },
  { value: "todos", label: "Todos", statuses: [] },
] satisfies { value: string; label: string; statuses: ReportStatus[] }[];

export type QueueBase = "/admin/publicaciones" | "/admin/reportes";
export type ReviewParam = "publicacion" | "reporte";

export type QueueRow = {
  id: string;
  title: string;
  subtitle: string;
  date: Date;
  status: string;
  tone: "pending" | "positive" | "neutral";
};

export function queueHref(
  base: QueueBase | `${QueueBase}/${string}`,
  { q, status, page }: { q?: string; status?: string; page?: number },
) {
  const params = new URLSearchParams();
  if (status) params.set("estado", status);
  if (q) params.set("q", q);
  if (page && page > 1) params.set("pagina", String(page));
  return params.size ? `${base}?${params}` : base;
}

export function reviewHref(
  base: QueueBase,
  queue: { q?: string; status?: string; page?: number },
  param: ReviewParam,
  id: string,
) {
  const params = new URLSearchParams();
  if (queue.status) params.set("estado", queue.status);
  if (queue.q) params.set("q", queue.q);
  if (queue.page && queue.page > 1) params.set("pagina", String(queue.page));
  params.set(param, id);
  return `${base}?${params}`;
}

export function readQueue<T extends { value: string }>(
  params: SearchParams,
  options: readonly T[],
) {
  const q = first(params, "q");
  const option =
    options.find(({ value }) => value === first(params, "estado")) ??
    options[0];
  const rawPage = first(params, "pagina");
  const page = /^\d+$/.test(rawPage)
    ? Math.max(1, Math.min(Number(rawPage), 100_000))
    : 1;
  return { q, option, page };
}

function pagination(total: number, requested: number) {
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(requested, pageCount);
  return { page, pageCount, skip: (page - 1) * PAGE_SIZE };
}

function groupedCounts<T extends string>(
  groups: { value: string; statuses: T[] }[],
  values: { status: T; total: number }[],
) {
  return Object.fromEntries(
    groups.map(({ value, statuses }) => [
      value,
      values.reduce(
        (sum, row) =>
          !statuses.length || statuses.includes(row.status)
            ? sum + row.total
            : sum,
        0,
      ),
    ]),
  );
}

async function publicationRows(
  where: Prisma.PropertyWhereInput,
  take: number,
  skip = 0,
  order: "asc" | "desc" = "desc",
): Promise<QueueRow[]> {
  const rows = await prisma.property.findMany({
    where,
    take,
    skip,
    orderBy: [{ updatedAt: order }, { id: "asc" }],
    select: {
      id: true,
      title: true,
      neighborhood: true,
      updatedAt: true,
      moderationStatus: true,
      owner: { select: { name: true } },
    },
  });
  return rows.map(
    ({ id, title, neighborhood, updatedAt, moderationStatus, owner }) => ({
      id,
      title,
      subtitle: `${neighborhood} · ${owner.name}`,
      date: updatedAt,
      status: MODERATION_LABELS[moderationStatus],
      tone:
        moderationStatus === "PENDING_REVIEW"
          ? "pending"
          : moderationStatus === "APPROVED"
            ? "positive"
            : "neutral",
    }),
  );
}

async function reportRows(
  where: Prisma.ReportWhereInput,
  take: number,
  skip = 0,
  order: "asc" | "desc" = "desc",
): Promise<QueueRow[]> {
  const rows = await prisma.report.findMany({
    where,
    take,
    skip,
    orderBy: [{ createdAt: order }, { id: "asc" }],
    select: {
      id: true,
      reason: true,
      status: true,
      targetId: true,
      targetType: true,
      createdAt: true,
    },
  });
  const propertyIds = [
    ...new Set(
      rows
        .filter(({ targetType }) => targetType === "PROPERTY")
        .map(({ targetId }) => targetId),
    ),
  ];
  const properties = propertyIds.length
    ? await prisma.property.findMany({
        where: { id: { in: propertyIds } },
        select: { id: true, title: true },
      })
    : [];
  const propertyTitles = new Map(
    properties.map(({ id, title }) => [id, title]),
  );
  return rows.map(
    ({ id, reason, status, targetId, targetType, createdAt }) => {
      const propertyTitle =
        targetType === "PROPERTY" ? propertyTitles.get(targetId) : undefined;
      return {
        id,
        title: propertyTitle ?? reason,
        subtitle: propertyTitle
          ? `${reportTargetLabels[targetType]} · ${reason}`
          : reportTargetLabels[targetType],
        date: createdAt,
        status: reportLabels[status],
        tone:
          status === "OPEN" || status === "REVIEWING"
            ? "pending"
            : status === "RESOLVED"
              ? "positive"
              : "neutral",
      };
    },
  );
}

export async function loadPublicationQueue(params: SearchParams) {
  const { q, option, page: requested } = readQueue(params, publicationOptions);
  const search: Prisma.PropertyWhereInput = {
    OR: q
      ? [
          { title: { contains: q, mode: "insensitive" } },
          { neighborhood: { contains: q, mode: "insensitive" } },
          { owner: { name: { contains: q, mode: "insensitive" } } },
        ]
      : undefined,
  };
  const rows = await prisma.property.groupBy({
    by: ["moderationStatus"],
    where: search,
    _count: { id: true },
  });
  const counts = groupedCounts(
    publicationOptions,
    rows.map(({ moderationStatus, _count }) => ({
      status: moderationStatus,
      total: _count.id,
    })),
  );
  const total = counts[option.value] ?? 0;
  const { page, pageCount, skip } = pagination(total, requested);
  const where = {
    ...search,
    moderationStatus: option.statuses.length
      ? { in: option.statuses }
      : undefined,
  };
  return {
    rows: await publicationRows(
      where,
      PAGE_SIZE,
      skip,
      option.value === "pendientes" ? "asc" : "desc",
    ),
    q,
    status: option.value,
    total,
    page,
    pageCount,
    counts,
  };
}

export async function loadReportQueue(params: SearchParams) {
  const { q, option, page: requested } = readQueue(params, reportOptions);
  const search: Prisma.ReportWhereInput = {
    OR: q
      ? [
          { reason: { contains: q, mode: "insensitive" } },
          { details: { contains: q, mode: "insensitive" } },
        ]
      : undefined,
  };
  const rows = await prisma.report.groupBy({
    by: ["status"],
    where: search,
    _count: { id: true },
  });
  const counts = groupedCounts(
    reportOptions,
    rows.map(({ status, _count }) => ({ status, total: _count.id })),
  );
  const total = counts[option.value] ?? 0;
  const { page, pageCount, skip } = pagination(total, requested);
  const where = {
    ...search,
    status: option.statuses.length ? { in: option.statuses } : undefined,
  };
  return {
    rows: await reportRows(
      where,
      PAGE_SIZE,
      skip,
      option.value === "abiertos" ? "asc" : "desc",
    ),
    q,
    status: option.value,
    total,
    page,
    pageCount,
    counts,
  };
}

export async function loadAdminOverview() {
  const pending = { moderationStatus: "PENDING_REVIEW" } as const;
  const activeReports: Prisma.ReportWhereInput = {
    status: { in: ["OPEN", "REVIEWING"] },
  };
  const [
    pendingCount,
    reportCount,
    publications,
    reports,
    userCount,
    pendingAgencies,
    suspendedCount,
  ] = await Promise.all([
    prisma.property.count({ where: pending }),
    prisma.report.count({ where: activeReports }),
    publicationRows(pending, 4, 0, "asc"),
    reportRows(activeReports, 4, 0, "asc"),
    prisma.user.count(),
    prisma.user.count({
      where: { accountType: "AGENCY", verifiedAt: null, status: "ACTIVE" },
    }),
    prisma.user.count({ where: { status: "SUSPENDED" } }),
  ]);
  return {
    pendingCount,
    reportCount,
    publications,
    reports,
    userCount,
    pendingAgencies,
    suspendedCount,
  };
}
