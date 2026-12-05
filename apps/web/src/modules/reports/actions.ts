"use server";

import { Prisma, prisma } from "@mh/database";
import { revalidatePath } from "next/cache";
import { z } from "zod";

import { type FormState, toFieldErrors } from "@/lib/form";
import { requireSession } from "@/modules/identity/session";
import { PUBLIC_WHERE } from "@/modules/properties/service";
import { publicationReportReasons } from "./reasons";

const schema = z.object({
  id: z.string().trim().min(1).max(100),
  reason: z.enum(publicationReportReasons, {
    error: "Selecciona el motivo del reporte.",
  }),
  details: z
    .string()
    .trim()
    .min(10, "Describe el problema en al menos 10 caracteres.")
    .max(1000, "Escribe hasta 1000 caracteres."),
});

export async function reportPublicationAction(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  const { user } = await requireSession();
  const input = schema.safeParse({
    id: formData.get("id"),
    reason: formData.get("reason"),
    details: formData.get("details"),
  });
  if (!input.success)
    return { status: "error", fieldErrors: toFieldErrors(input.error.issues) };
  const { id, reason, details } = input.data;

  try {
    const result = await saveReport(user.id, id, reason, details);
    if (result.status === "success") revalidatePath("/admin", "layout");
    return result;
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2034"
    ) {
      return {
        status: "error",
        message:
          "El caso cambió mientras guardabas. Intenta enviar el reporte nuevamente.",
      };
    }
    return {
      status: "error",
      message: "No se pudo enviar el reporte. Inténtalo de nuevo.",
    };
  }
}

async function saveReport(
  reporterId: string,
  targetId: string,
  reason: string,
  details: string,
): Promise<FormState> {
  return prisma.$transaction(
    async (db): Promise<FormState> => {
      const property = await db.property.findFirst({
        where: { ...PUBLIC_WHERE, id: targetId },
        select: { ownerId: true },
      });
      if (!property)
        return {
          status: "error",
          message: "La publicación ya no está disponible.",
        };
      if (property.ownerId === reporterId)
        return {
          status: "error",
          message: "Esta publicación pertenece a tu cuenta.",
        };

      const target = { reporterId, targetType: "PROPERTY", targetId } as const;
      const existing = await db.report.findFirst({
        where: { ...target, status: { in: ["OPEN", "REVIEWING"] } },
        select: { id: true },
      });
      if (existing)
        return {
          status: "success",
          message: "Ya tienes un reporte en curso para esta vivienda.",
        };

      await db.report.create({ data: { ...target, reason, details } });
      return {
        status: "success",
        message:
          "Recibimos tu reporte. El equipo de administración lo revisará.",
      };
    },
    { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
  );
}
