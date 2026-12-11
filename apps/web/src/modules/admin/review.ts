import { prisma } from "@mh/database";

export function getPublicationForReview(id: string) {
  return prisma.property.findUnique({
    where: { id },
    select: {
      id: true,
      title: true,
      description: true,
      city: true,
      neighborhood: true,
      type: true,
      price: true,
      bedrooms: true,
      bathrooms: true,
      areaM2: true,
      parkingSpaces: true,
      moderationStatus: true,
      availability: true,
      rejectionReason: true,
      updatedAt: true,
      owner: { select: { name: true } },
      media: {
        where: { type: "IMAGE" },
        orderBy: [{ position: "asc" }, { id: "asc" }],
        take: 12,
        select: { url: true, altText: true },
      },
    },
  });
}

export async function getReportForReview(id: string) {
  const report = await prisma.report.findUnique({
    where: { id },
    select: {
      id: true,
      reason: true,
      details: true,
      status: true,
      targetId: true,
      targetType: true,
      createdAt: true,
      updatedAt: true,
      reporter: { select: { name: true } },
    },
  });
  if (!report) return null;

  const property =
    report.targetType === "PROPERTY"
      ? await prisma.property.findUnique({
          where: { id: report.targetId },
          select: { id: true, title: true, neighborhood: true },
        })
      : null;
  const targetUser =
    report.targetType === "USER"
      ? await prisma.user.findUnique({
          where: { id: report.targetId },
          select: { id: true, name: true, email: true, status: true },
        })
      : null;
  return { report, property, targetUser };
}

const auditActions = {
  "property.approved": "Publicación aprobada",
  "property.rejected": "Publicación rechazada",
  "property.withdrawn": "Publicación retirada del catálogo",
  "report.reviewing": "Reporte en revisión",
  "report.resolved": "Reporte resuelto",
  "report.dismissed": "Reporte descartado",
};

export async function getReviewHistory(
  entity: "Property" | "Report",
  id: string,
) {
  const rows = await prisma.auditLog.findMany({
    where: { entity, entityId: id, action: { in: Object.keys(auditActions) } },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: 10,
    select: {
      id: true,
      action: true,
      createdAt: true,
      metadata: true,
      actor: { select: { name: true } },
    },
  });
  return rows.map((row) => {
    const metadata = row.metadata;
    const note =
      metadata &&
      typeof metadata === "object" &&
      !Array.isArray(metadata) &&
      typeof metadata.note === "string"
        ? metadata.note
        : null;
    return {
      id: row.id,
      label: auditActions[row.action as keyof typeof auditActions],
      date: row.createdAt,
      actor: row.actor?.name,
      note,
    };
  });
}

export type PublicationReviewDetail = NonNullable<
  Awaited<ReturnType<typeof getPublicationForReview>>
>;
export type ReportReviewDetail = NonNullable<
  Awaited<ReturnType<typeof getReportForReview>>
>;
export type ReviewHistoryEntry = Awaited<
  ReturnType<typeof getReviewHistory>
>[number];
