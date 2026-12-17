import { prisma } from "@mh/database";

import { PUBLIC_WHERE } from "@/modules/properties/service";

export const adminPeriods = [7, 30, 90] as const;
export type AdminPeriod = (typeof adminPeriods)[number];

export const activityLabels = {
  accounts: "Cuentas nuevas",
  publications: "Publicaciones lanzadas",
  visits: "Visitas solicitadas",
  reports: "Reportes recibidos",
} as const;
type EventType = keyof typeof activityLabels;

const dayMs = 86_400_000;
const bogotaOffsetMs = 5 * 3_600_000;
const labelDate = new Intl.DateTimeFormat("es-CO", {
  day: "numeric",
  month: "short",
  timeZone: "America/Bogota",
});
const rangeDate = new Intl.DateTimeFormat("es-CO", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "America/Bogota",
});

function periodBoundary(now: Date, daysBeforeTomorrow: number) {
  const local = new Date(now.getTime() - bogotaOffsetMs);
  local.setUTCHours(0, 0, 0, 0);
  return new Date(
    local.getTime() + bogotaOffsetMs + (1 - daysBeforeTomorrow) * dayMs,
  );
}

export async function loadAdminAnalytics(days: AdminPeriod, now = new Date()) {
  const end = periodBoundary(now, 0);
  const start = periodBoundary(now, days);
  const previous = periodBoundary(now, days * 2);
  const [events, visible, neighborhoods] = await Promise.all([
    prisma.$queryRaw<{ kind: EventType; day: string; total: number }[]>`
      SELECT kind, ((occurred - interval '5 hours')::date)::text AS day, count(*)::int AS total
      FROM (
        SELECT 'accounts' AS kind, "createdAt" AS occurred FROM users
          WHERE "createdAt" >= ${previous} AND "createdAt" < ${end}
        UNION ALL
        SELECT 'publications', "publishedAt" FROM properties
          WHERE "publishedAt" >= ${previous} AND "publishedAt" < ${end}
        UNION ALL
        SELECT 'visits', "createdAt" FROM visits
          WHERE "createdAt" >= ${previous} AND "createdAt" < ${end}
        UNION ALL
        SELECT 'reports', "createdAt" FROM reports
          WHERE "createdAt" >= ${previous} AND "createdAt" < ${end}
      ) AS activity
      GROUP BY 1, 2
    `,
    prisma.property.count({ where: PUBLIC_WHERE }),
    prisma.property.groupBy({
      by: ["city", "neighborhood"],
      where: PUBLIC_WHERE,
      _count: { id: true },
      orderBy: [
        { _count: { id: "desc" } },
        { city: "asc" },
        { neighborhood: "asc" },
      ],
      take: 5,
    }),
  ]);
  const startKey = start.toISOString().slice(0, 10);
  const metrics = (Object.keys(activityLabels) as EventType[]).map((kind) => {
    const rows = events.filter((event) => event.kind === kind);
    const current = rows.filter((event) => event.day >= startKey);
    const total = current.reduce((sum, event) => sum + event.total, 0);
    const prior = rows
      .filter((event) => event.day < startKey)
      .reduce((sum, event) => sum + event.total, 0);
    return {
      kind,
      label: activityLabels[kind],
      total,
      previous: prior,
      change: total - prior,
    };
  });
  const bucketSize = days === 7 ? 1 : days === 30 ? 5 : 15;
  const buckets = Array.from(
    { length: Math.ceil(days / bucketSize) },
    (_, index) => {
      const from = new Date(start.getTime() + index * bucketSize * dayMs);
      const until = new Date(
        Math.min(end.getTime(), from.getTime() + bucketSize * dayMs),
      );
      const fromKey = from.toISOString().slice(0, 10);
      const untilKey = until.toISOString().slice(0, 10);
      const label = labelDate.format(from);
      return {
        key: fromKey,
        label,
        range:
          bucketSize === 1
            ? label
            : labelDate.formatRange(from, new Date(until.getTime() - dayMs)),
        values: metrics.map(({ kind }) =>
          events
            .filter(
              (item) =>
                item.kind === kind &&
                item.day >= fromKey &&
                item.day < untilKey,
            )
            .reduce((sum, item) => sum + item.total, 0),
        ),
      };
    },
  );
  return {
    metrics,
    buckets,
    visible,
    neighborhoods,
    range: {
      from: rangeDate.format(start),
      to: rangeDate.format(new Date(end.getTime() - dayMs)),
    },
  };
}
