"use server";

import { revalidatePath } from "next/cache";
import { hasRole, setUserStatusSchema, setUserVerificationSchema } from "@mh/contracts";
import { prisma } from "@mh/database";
import { z } from "zod";

import { toFieldErrors, type FormState } from "@/lib/form";
import { requireRole } from "@/modules/identity/session";

const versionField = z.iso.datetime();
const roleSchema = z.object({
  userId: z.string().min(1),
  version: versionField,
  role: z.enum(["USER", "ADMIN"], { error: "Selecciona un rol válido." }),
});

function values(formData: FormData) {
  return {
    userId: formData.get("userId"),
    version: formData.get("version"),
    status: formData.get("status"),
    reason: formData.get("reason") ?? "",
    verified: formData.get("verified"),
    role: formData.get("role"),
  };
}

const stale =
  "La cuenta cambió desde que abriste la ficha. Actualiza la página para ver el estado más reciente.";

function protectedTarget(
  actor: { id: string; role: string },
  target: { id: string; role: string },
): string | null {
  if (target.id === actor.id) {
    return "No puedes suspender ni cambiar el rol de tu propia cuenta.";
  }
  if (target.role !== "USER" && !hasRole(actor.role, "SUPER_ADMIN")) {
    return "Solo un superadministrador puede modificar cuentas con rol administrativo.";
  }
  return null;
}

export async function updateUserStatusAction(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  const { user: actor } = await requireRole("ADMIN");
  const parsed = setUserStatusSchema
    .extend({ version: versionField })
    .safeParse(values(formData));
  if (!parsed.success) {
    return { status: "error", fieldErrors: toFieldErrors(parsed.error.issues) };
  }
  const { userId, version, status, reason } = parsed.data;
  const suspension = status === "SUSPENDED";

  let outcome: "ok" | "stale" | "forbidden" | "missing";
  try {
    outcome = await prisma.$transaction(async (db) => {
      const target = await db.user.findUnique({
        where: { id: userId },
        select: { id: true, name: true, role: true, status: true },
      });
      if (!target) return "missing";
      if (target.id === actor.id) return "forbidden";
      if (target.role !== "USER" && !hasRole(actor.role, "SUPER_ADMIN")) {
        return "forbidden";
      }

      const result = await db.user.updateMany({
        where: { id: userId, updatedAt: new Date(version) },
        data: {
          status,
          statusReason: suspension ? reason : null,
        },
      });
      if (!result.count) return "stale";

      if (suspension) {
        await db.session.deleteMany({ where: { userId } });
      }
      await db.auditLog.create({
        data: {
          actorId: actor.id,
          action: suspension ? "user.suspended" : "user.activated",
          entity: "User",
          entityId: userId,
          metadata: { note: suspension ? reason : "Cuenta reactivada" },
        },
      });
      await db.notification.create({
        data: {
          userId,
          type: "SYSTEM",
          title: suspension ? "Cuenta suspendida" : "Cuenta reactivada",
          body: suspension
            ? reason
            : "Tu cuenta volvió a estar activa. Ya puedes ingresar de nuevo.",
          link: suspension ? "/cuenta-suspendida" : "/panel",
        },
      });
      return "ok";
    });
  } catch {
    return {
      status: "error",
      message: "No se pudo actualizar la cuenta. Inténtalo de nuevo.",
    };
  }

  if (outcome === "stale") return { status: "error", message: stale };
  if (outcome === "missing")
    return { status: "error", message: "La cuenta ya no existe." };
  if (outcome === "forbidden")
    return {
      status: "error",
      message: protectedTarget(actor, { id: userId, role: "USER" }) ??
        "No tienes permiso para modificar esta cuenta.",
    };

  revalidatePath("/admin/usuarios");
  revalidatePath("/admin");
  revalidatePath("/panel", "layout");
  return {
    status: "success",
    message: suspension
      ? "Cuenta suspendida y sesiones cerradas."
      : "Cuenta reactivada.",
  };
}

export async function setUserVerificationAction(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  const { user: actor } = await requireRole("ADMIN");
  const parsed = setUserVerificationSchema
    .extend({ version: versionField })
    .safeParse(values(formData));
  if (!parsed.success) {
    return { status: "error", fieldErrors: toFieldErrors(parsed.error.issues) };
  }
  const { userId, version, verified } = parsed.data;
  const verify = verified === "true";

  let outcome: "ok" | "stale" | "missing" | "person";
  try {
    outcome = await prisma.$transaction(async (db) => {
      const target = await db.user.findUnique({
        where: { id: userId },
        select: { id: true, name: true, accountType: true },
      });
      if (!target) return "missing";
      if (target.accountType !== "AGENCY") return "person";

      const result = await db.user.updateMany({
        where: { id: userId, updatedAt: new Date(version) },
        data: { verifiedAt: verify ? new Date() : null },
      });
      if (!result.count) return "stale";

      await db.auditLog.create({
        data: {
          actorId: actor.id,
          action: verify ? "user.verified" : "user.unverified",
          entity: "User",
          entityId: userId,
          metadata: {
            note: verify
              ? "Datos de la inmobiliaria confirmados."
              : "Verificación retirada.",
          },
        },
      });
      await db.notification.create({
        data: {
          userId,
          type: "SYSTEM",
          title: verify
            ? "Inmobiliaria verificada"
            : "Verificación retirada",
          body: verify
            ? "Tu cuenta ya muestra la insignia de inmobiliaria verificada."
            : "El equipo retiró la verificación de tu cuenta. Revisa tus datos.",
          link: "/panel?perfil=1",
        },
      });
      return "ok";
    });
  } catch {
    return {
      status: "error",
      message: "No se pudo actualizar la verificación. Inténtalo de nuevo.",
    };
  }

  if (outcome === "stale") return { status: "error", message: stale };
  if (outcome === "missing")
    return { status: "error", message: "La cuenta ya no existe." };
  if (outcome === "person")
    return {
      status: "error",
      message: "Solo las cuentas de inmobiliaria se pueden verificar.",
    };

  revalidatePath("/admin/usuarios");
  revalidatePath("/panel", "layout");
  return {
    status: "success",
    message: verify
      ? "Inmobiliaria verificada."
      : "Verificación retirada.",
  };
}

export async function setUserRoleAction(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  const { user: actor } = await requireRole("SUPER_ADMIN");
  const parsed = roleSchema.safeParse(values(formData));
  if (!parsed.success) {
    return { status: "error", fieldErrors: toFieldErrors(parsed.error.issues) };
  }
  const { userId, version, role } = parsed.data;

  if (userId === actor.id) {
    return {
      status: "error",
      message: "No puedes cambiar el rol de tu propia cuenta.",
    };
  }

  let outcome: "ok" | "stale" | "missing" | "super";
  try {
    outcome = await prisma.$transaction(async (db) => {
      const target = await db.user.findUnique({
        where: { id: userId },
        select: { id: true, name: true, role: true },
      });
      if (!target) return "missing";
      if (target.role === "SUPER_ADMIN") return "super";

      const result = await db.user.updateMany({
        where: { id: userId, updatedAt: new Date(version) },
        data: { role },
      });
      if (!result.count) return "stale";

      await db.auditLog.create({
        data: {
          actorId: actor.id,
          action: "user.role_changed",
          entity: "User",
          entityId: userId,
          metadata: { note: `Rol anterior: ${target.role}. Rol nuevo: ${role}.` },
        },
      });
      await db.notification.create({
        data: {
          userId,
          type: "SYSTEM",
          title: "Rol actualizado",
          body:
            role === "ADMIN"
              ? "Tu cuenta ahora tiene acceso de administración."
              : "Tu cuenta pasó a ser una cuenta de usuario.",
          link: role === "ADMIN" ? "/admin" : "/panel",
        },
      });
      return "ok";
    });
  } catch {
    return {
      status: "error",
      message: "No se pudo cambiar el rol. Inténtalo de nuevo.",
    };
  }

  if (outcome === "stale") return { status: "error", message: stale };
  if (outcome === "missing")
    return { status: "error", message: "La cuenta ya no existe." };
  if (outcome === "super")
    return {
      status: "error",
      message: "El rol de superadministrador no se cambia desde esta ficha.",
    };

  revalidatePath("/admin/usuarios");
  revalidatePath("/admin");
  revalidatePath("/panel", "layout");
  return { status: "success", message: "Rol actualizado." };
}
