import { prisma } from "@mh/database";

import type { VisitItem } from "./labels";

export async function listVisitsForUser(userId: string): Promise<VisitItem[]> {
  const rows = await prisma.visit.findMany({
    where: { OR: [{ requesterId: userId }, { hostId: userId }] },
    orderBy: { createdAt: "desc" },
    include: {
      property: {
        select: {
          id: true,
          title: true,
          media: {
            orderBy: { position: "asc" },
            take: 1,
            select: { url: true },
          },
        },
      },
      requester: { select: { name: true } },
      host: { select: { name: true } },
    },
  });

  return rows.map((row) => {
    const isRequester = row.requesterId === userId;
    return {
      id: row.id,
      propertyId: row.propertyId,
      propertyTitle: row.property.title,
      propertyCover: row.property.media[0]?.url ?? null,
      status: row.status,
      scheduledAt: row.scheduledAt?.toISOString() ?? null,
      notes: row.notes,
      createdAt: row.createdAt.toISOString(),
      counterpartName: isRequester ? row.host.name : row.requester.name,
      direction: isRequester ? "requested" : "received",
    };
  });
}

/** Solicitudes de visita pendientes de respuesta para el anfitrión. */
export async function countPendingVisitsForHost(
  userId: string,
): Promise<number> {
  return prisma.visit.count({ where: { hostId: userId, status: "REQUESTED" } });
}

export function listUpcomingConfirmedVisits(userId: string, limit = 4) {
  return prisma.visit.findMany({
    where: {
      OR: [{ requesterId: userId }, { hostId: userId }],
      status: "ACCEPTED",
      scheduledAt: { gte: new Date() },
    },
    orderBy: [{ scheduledAt: "asc" }, { id: "asc" }],
    take: limit,
    select: {
      id: true,
      scheduledAt: true,
      property: { select: { title: true } },
    },
  });
}

/** Visitas confirmadas que aún no ocurren, como solicitante o anfitrión. */
export function countUpcomingVisitsForUser(userId: string): Promise<number> {
  return prisma.visit.count({
    where: {
      OR: [{ requesterId: userId }, { hostId: userId }],
      status: "ACCEPTED",
      scheduledAt: { gte: new Date() },
    },
  });
}
