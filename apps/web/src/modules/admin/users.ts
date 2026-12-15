import {
  prisma,
  type AccountStatus,
  type AccountType,
  type Prisma,
} from "@mh/database";

import { first, type SearchParams } from "@/modules/properties/public-search";

const PAGE_SIZE = 12;

export const userStatusOptions = [
  { value: "activas", label: "Activas", statuses: ["ACTIVE"] },
  { value: "suspendidas", label: "Suspendidas", statuses: ["SUSPENDED"] },
  {
    value: "todas",
    label: "Todas",
    statuses: ["ACTIVE", "SUSPENDED", "DELETED"],
  },
] satisfies { value: string; label: string; statuses: AccountStatus[] }[];

export const userTypeOptions = [
  { value: "todas", label: "Todas" },
  { value: "personas", label: "Personas" },
  { value: "inmobiliarias", label: "Inmobiliarias" },
  { value: "por-verificar", label: "Por verificar" },
] as const;

type UserTypeOption = (typeof userTypeOptions)[number]["value"];

export const ROLE_LABELS: Record<string, string> = {
  USER: "Usuario",
  ADMIN: "Administrador",
  SUPER_ADMIN: "Superadmin",
};

export const STATUS_LABELS: Record<string, string> = {
  ACTIVE: "Activa",
  SUSPENDED: "Suspendida",
  DELETED: "Eliminada",
};

export const ACCOUNT_TYPE_VALUES: Record<
  (typeof userTypeOptions)[number]["value"],
  AccountType | undefined
> = {
  todas: undefined,
  personas: "PERSON",
  inmobiliarias: "AGENCY",
  "por-verificar": "AGENCY",
};

export type UserDirectoryRow = {
  id: string;
  name: string;
  email: string;
  image: string | null;
  accountType: AccountType;
  role: string;
  status: AccountStatus;
  verifiedAt: Date | null;
  createdAt: Date;
  legalName: string | null;
  properties: number;
  conversations: number;
  reports: number;
};

export type UserDirectory = {
  rows: UserDirectoryRow[];
  q: string;
  status: string;
  type: UserTypeOption;
  total: number;
  page: number;
  pageCount: number;
  counts: Record<string, number>;
  pendingAgencies: number;
};

function readUserQueue(params: SearchParams) {
  const q = first(params, "q");
  const status =
    userStatusOptions.find(({ value }) => value === first(params, "estado")) ??
    userStatusOptions[0];
  const type =
    userTypeOptions.find(({ value }) => value === first(params, "tipo"))
      ?.value ?? userTypeOptions[0].value;
  const rawPage = first(params, "pagina");
  const page = /^\d+$/.test(rawPage)
    ? Math.max(1, Math.min(Number(rawPage), 100_000))
    : 1;
  return { q, status, type, page };
}

function userWhere(
  q: string,
  type: UserTypeOption,
  statuses?: AccountStatus[],
): Prisma.UserWhereInput {
  return {
    status: statuses ? { in: statuses } : undefined,
    accountType: ACCOUNT_TYPE_VALUES[type],
    verifiedAt: type === "por-verificar" ? null : undefined,
    OR: q
      ? [
          { name: { contains: q, mode: "insensitive" } },
          { email: { contains: q, mode: "insensitive" } },
          { phone: { contains: q, mode: "insensitive" } },
          { legalName: { contains: q, mode: "insensitive" } },
          { nit: { contains: q, mode: "insensitive" } },
        ]
      : undefined,
  };
}

function pagination(total: number, requested: number) {
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(requested, pageCount);
  return { page, pageCount, skip: (page - 1) * PAGE_SIZE };
}

export function userHref(
  base: string,
  {
    q,
    status,
    type,
    page,
    userId,
  }: {
    q?: string;
    status?: string;
    type?: string;
    page?: number;
    userId?: string;
  },
) {
  const params = new URLSearchParams();
  if (q) params.set("q", q);
  if (status) params.set("estado", status);
  if (type && type !== "todas") params.set("tipo", type);
  if (page && page > 1) params.set("pagina", String(page));
  if (userId) params.set("usuario", userId);
  return params.size ? `${base}?${params}` : base;
}

export async function loadUserDirectory(
  params: SearchParams,
): Promise<UserDirectory> {
  const { q, status, type, page: requested } = readUserQueue(params);

  const filters = userWhere(q, type);
  const counts = Object.fromEntries(
    await Promise.all(
      userStatusOptions.map(async (option) => [
        option.value,
        await prisma.user.count({
          where: userWhere(q, type, option.statuses),
        }),
      ]),
    ),
  ) as Record<string, number>;
  const total = counts[status.value] ?? 0;
  const { page, pageCount, skip } = pagination(total, requested);

  const [rows, pendingAgencies] = await Promise.all([
    prisma.user.findMany({
      where: { ...filters, status: { in: status.statuses } },
      take: PAGE_SIZE,
      skip,
      orderBy: [{ status: "asc" }, { createdAt: "desc" }, { id: "asc" }],
      select: {
        id: true,
        name: true,
        email: true,
        image: true,
        accountType: true,
        role: true,
        status: true,
        verifiedAt: true,
        createdAt: true,
        legalName: true,
        _count: {
          select: {
            properties: true,
            participations: true,
            reportsFiled: true,
          },
        },
      },
    }),
    prisma.user.count({
      where: { accountType: "AGENCY", verifiedAt: null, status: "ACTIVE" },
    }),
  ]);

  return {
    rows: rows.map((row) => ({
      ...row,
      properties: row._count.properties,
      conversations: row._count.participations,
      reports: row._count.reportsFiled,
    })),
    q,
    status: status.value,
    type,
    total,
    page,
    pageCount,
    counts,
    pendingAgencies,
  };
}

export type UserAdminDetail = NonNullable<
  Awaited<ReturnType<typeof getUserForAdmin>>
>;

export async function getUserForAdmin(id: string) {
  const user = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      email: true,
      image: true,
      phone: true,
      role: true,
      status: true,
      statusReason: true,
      accountType: true,
      intent: true,
      legalName: true,
      nit: true,
      companyAddress: true,
      bio: true,
      city: true,
      neighborhood: true,
      verifiedAt: true,
      termsAcceptedAt: true,
      createdAt: true,
      updatedAt: true,
      _count: {
        select: {
          properties: true,
          participations: true,
          visitsRequested: true,
          visitsReceived: true,
          reportsFiled: true,
          leasesAsTenant: true,
          leasesAsOwner: true,
        },
      },
      properties: {
        orderBy: [{ updatedAt: "desc" }, { id: "asc" }],
        take: 5,
        select: {
          id: true,
          title: true,
          moderationStatus: true,
          availability: true,
          updatedAt: true,
        },
      },
      leasesAsTenant: {
        where: { status: "ACTIVE" },
        take: 1,
        select: {
          id: true,
          monthlyRent: true,
          startDate: true,
          property: { select: { title: true } },
        },
      },
      leasesAsOwner: {
        where: { status: "ACTIVE" },
        take: 1,
        select: {
          id: true,
          monthlyRent: true,
          startDate: true,
          tenant: { select: { name: true } },
          property: { select: { title: true } },
        },
      },
      sessions: {
        orderBy: { createdAt: "desc" },
        take: 1,
        select: { createdAt: true, updatedAt: true, userAgent: true },
      },
    },
  });
  if (!user) return null;

  const [audit, unreadNotifications] = await Promise.all([
    prisma.auditLog.findMany({
      where: {
        OR: [
          { entity: "User", entityId: id },
          { actorId: id, entity: "User" },
        ],
      },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      take: 8,
      select: {
        id: true,
        action: true,
        metadata: true,
        createdAt: true,
        actor: { select: { name: true } },
      },
    }),
    prisma.notification.count({ where: { userId: id, readAt: null } }),
  ]);

  return {
    ...user,
    counts: {
      properties: user._count.properties,
      conversations: user._count.participations,
      visitsRequested: user._count.visitsRequested,
      visitsReceived: user._count.visitsReceived,
      reportsFiled: user._count.reportsFiled,
      leases: user._count.leasesAsTenant + user._count.leasesAsOwner,
    },
    audit,
    unreadNotifications,
  };
}

export const auditActionLabels: Record<string, string> = {
  "property.create": "Publicación creada",
  "property.update": "Publicación actualizada",
  "property.availability": "Disponibilidad cambiada",
  "property.archive": "Publicación archivada",
  "property.approved": "Publicación aprobada",
  "property.rejected": "Publicación rechazada",
  "property.withdrawn": "Publicación retirada",
  "report.reviewing": "Reporte en revisión",
  "report.resolved": "Reporte resuelto",
  "report.dismissed": "Reporte descartado",
  "user.suspended": "Cuenta suspendida",
  "user.activated": "Cuenta reactivada",
  "user.verified": "Inmobiliaria verificada",
  "user.unverified": "Verificación retirada",
  "user.role_changed": "Rol actualizado",
  USER_REGISTERED: "Cuenta creada",
};

export const auditEntityLabels: Record<string, string> = {
  User: "Cuenta",
  Property: "Publicación",
  Report: "Reporte",
};

export type AuditEntry = {
  id: string;
  action: string;
  entityLabel: string;
  target: string | null;
  note: string | null;
  createdAt: Date;
  actor: string | null;
};

export async function loadAuditLog(
  params: SearchParams,
): Promise<{ rows: AuditEntry[]; q: string }> {
  const q = first(params, "q");
  const raw = await prisma.auditLog.findMany({
    where: q
      ? {
          OR: [
            { action: { contains: q, mode: "insensitive" } },
            { entity: { contains: q, mode: "insensitive" } },
            { actor: { name: { contains: q, mode: "insensitive" } } },
          ],
        }
      : undefined,
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: 100,
    select: {
      id: true,
      action: true,
      entity: true,
      entityId: true,
      metadata: true,
      createdAt: true,
      actor: { select: { name: true } },
    },
  });

  const userIds = new Set<string>();
  const propertyIds = new Set<string>();
  const reportIds = new Set<string>();
  for (const row of raw) {
    if (!row.entityId) continue;
    if (row.entity === "User") userIds.add(row.entityId);
    if (row.entity === "Property") propertyIds.add(row.entityId);
    if (row.entity === "Report") reportIds.add(row.entityId);
  }

  const [users, properties, reports] = await Promise.all([
    userIds.size
      ? prisma.user.findMany({
          where: { id: { in: [...userIds] } },
          select: { id: true, name: true },
        })
      : [],
    propertyIds.size
      ? prisma.property.findMany({
          where: { id: { in: [...propertyIds] } },
          select: { id: true, title: true },
        })
      : [],
    reportIds.size
      ? prisma.report.findMany({
          where: { id: { in: [...reportIds] } },
          select: {
            id: true,
            reason: true,
            targetType: true,
            targetId: true,
          },
        })
      : [],
  ]);

  const reportTargetIds = {
    USER: new Set<string>(),
    PROPERTY: new Set<string>(),
  };
  for (const report of reports) {
    if (report.targetType === "USER") reportTargetIds.USER.add(report.targetId);
    if (report.targetType === "PROPERTY")
      reportTargetIds.PROPERTY.add(report.targetId);
  }

  const [reportUsers, reportProperties] = await Promise.all([
    reportTargetIds.USER.size
      ? prisma.user.findMany({
          where: { id: { in: [...reportTargetIds.USER] } },
          select: { id: true, name: true },
        })
      : [],
    reportTargetIds.PROPERTY.size
      ? prisma.property.findMany({
          where: { id: { in: [...reportTargetIds.PROPERTY] } },
          select: { id: true, title: true },
        })
      : [],
  ]);

  const userNames = new Map(users.map((user) => [user.id, user.name]));
  const propertyTitles = new Map(
    properties.map((property) => [property.id, property.title]),
  );
  const reportUsersById = new Map(
    reportUsers.map((user) => [user.id, user.name]),
  );
  const reportPropertiesById = new Map(
    reportProperties.map((property) => [property.id, property.title]),
  );
  const reportsById = new Map(reports.map((report) => [report.id, report]));

  function targetFor(entity: string, entityId: string | null) {
    if (!entityId) return null;
    if (entity === "User") return userNames.get(entityId) ?? null;
    if (entity === "Property") return propertyTitles.get(entityId) ?? null;
    if (entity === "Report") {
      const report = reportsById.get(entityId);
      if (!report) return null;
      if (report.targetType === "USER")
        return reportUsersById.get(report.targetId) ?? null;
      if (report.targetType === "PROPERTY")
        return reportPropertiesById.get(report.targetId) ?? null;
      return null;
    }
    return null;
  }

  return {
    q,
    rows: raw.map((row) => {
      const metadata = row.metadata;
      const note =
        metadata &&
        typeof metadata === "object" &&
        !Array.isArray(metadata) &&
        typeof metadata.note === "string"
          ? metadata.note
          : metadata &&
              typeof metadata === "object" &&
              !Array.isArray(metadata) &&
              typeof metadata.reason === "string"
            ? metadata.reason
            : null;
      return {
        id: row.id,
        action: row.action,
        entityLabel: auditEntityLabels[row.entity] ?? row.entity,
        target: targetFor(row.entity, row.entityId),
        note,
        createdAt: row.createdAt,
        actor: row.actor?.name ?? null,
      };
    }),
  };
}
