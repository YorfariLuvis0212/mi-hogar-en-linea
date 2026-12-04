"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@mh/database";
import { z } from "zod";

import { type FormState, toFieldErrors } from "@/lib/form";
import { reportReviewChoices } from "@/modules/admin/review-options";
import { requireRole } from "@/modules/identity/session";

const targetSchema = z.object({
  id: z.string().trim().min(1).max(100),
  version: z.iso.datetime(),
  note: z.string().trim().max(400, "Escribe hasta 400 caracteres."),
});

const publicationSchema = targetSchema
  .extend({
    decision: z.enum(["APPROVED", "REJECTED", "WITHDRAWN"], {
      error: "Selecciona una decisión.",
    }),
  })
  .refine((value) => value.decision === "APPROVED" || value.note.length >= 10, {
    path: ["note"],
    message: "Explica el motivo en al menos 10 caracteres.",
  });
const reportSchema = targetSchema.extend({
  decision: z.enum(["REVIEWING", "RESOLVED", "DISMISSED"], {
    error: "Selecciona una decisión.",
  }),
});

const stale =
  "El caso cambió desde que lo abriste. Actualiza la página para ver el estado más reciente.";

function values(formData: FormData) {
  return {
    id: formData.get("id"),
    version: formData.get("version"),
    note: formData.get("note") ?? "",
    decision: formData.get("decision"),
  };
}

export async function reviewPublicationAction(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  const { user: reviewer } = await requireRole("ADMIN");
  const parsed = publicationSchema.safeParse(values(formData));
  if (!parsed.success)
    return { status: "error", fieldErrors: toFieldErrors(parsed.error.issues) };
  const { id, version, decision, note } = parsed.data;
  const approved = decision === "APPROVED";
  const withdrawn = decision === "WITHDRAWN";
  const title = approved
    ? "Publicación aprobada"
    : withdrawn
      ? "Publicación retirada"
      : "Publicación rechazada";
  const where = {
    id,
    updatedAt: new Date(version),
    moderationStatus: withdrawn ? "APPROVED" : "PENDING_REVIEW",
  } as const;

  let changed: boolean;
  try {
    changed = await prisma.$transaction(async (db) => {
      const property = await db.property.findFirst({
        where,
        select: { title: true, publishedAt: true, ownerId: true },
      });
      if (!property) return false;
      const result = await db.property.updateMany({
        where,
        data: {
          moderationStatus: approved ? "APPROVED" : "REJECTED",
          publishedAt: approved
            ? (property.publishedAt ?? new Date())
            : undefined,
          rejectionReason: approved ? null : note,
        },
      });
      if (!result.count) return false;

      await db.auditLog.create({
        data: {
          actorId: reviewer.id,
          entity: "Property",
          entityId: id,
          action: "property." + decision.toLowerCase(),
          metadata: { note },
        },
      });
      await db.notification.create({
        data: {
          userId: property.ownerId,
          type: "MODERATION",
          title,
          body: approved ? property.title : `${property.title} · ${note}`,
          link: "/panel/inmuebles",
        },
      });
      return true;
    });
  } catch {
    return {
      status: "error",
      message: "No se pudo guardar la decisión. Inténtalo de nuevo.",
    };
  }
  if (!changed) return { status: "error", message: stale };

  revalidatePath("/admin", "layout");
  revalidatePath("/");
  revalidatePath("/inmuebles");
  revalidatePath("/inmuebles/[slug]", "page");
  revalidatePath("/panel");
  revalidatePath("/panel/inmuebles");
  return { status: "success", message: title + "." };
}

export async function reviewReportAction(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  const { user: reviewer } = await requireRole("ADMIN");
  const parsed = reportSchema.safeParse(values(formData));
  if (!parsed.success)
    return { status: "error", fieldErrors: toFieldErrors(parsed.error.issues) };
  const { id, decision, version, note } = parsed.data;
  const where = { id, updatedAt: new Date(version) };

  let changed: boolean;
  try {
    changed = await prisma.$transaction(async (db) => {
      const report = await db.report.findFirst({
        where,
        select: { status: true },
      });
      if (
        !report ||
        !reportReviewChoices(report.status).some(
          ({ value }) => value === decision,
        )
      )
        return false;
      const result = await db.report.updateMany({
        where: { ...where, status: report.status },
        data: { status: decision },
      });
      if (!result.count) return false;
      await db.auditLog.create({
        data: {
          actorId: reviewer.id,
          entity: "Report",
          entityId: id,
          action: `report.${decision.toLowerCase()}`,
          metadata: { note },
        },
      });
      return true;
    });
  } catch {
    return {
      status: "error",
      message: "No se pudo guardar la decisión. Inténtalo de nuevo.",
    };
  }
  if (!changed) return { status: "error", message: stale };

  revalidatePath("/admin", "layout");
  return { status: "success", message: "Estado del reporte actualizado." };
}
