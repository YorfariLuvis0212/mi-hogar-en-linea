"use server";

import { revalidatePath } from "next/cache";

import { prisma } from "@mh/database";
import { requireSession } from "@/modules/identity/session";

function revalidateNotifications() {
  revalidatePath("/panel/notificaciones");
  revalidatePath("/panel");
  revalidatePath("/admin");
  // La campanita vive en la cabecera de todo el sitio y en el shell del panel:
  // invalida el layout para que el contador no quede desfasado.
  revalidatePath("/", "layout");
}

/** Marca como leídas todas las notificaciones del usuario autenticado. */
export async function markNotificationsReadAction(): Promise<void> {
  const session = await requireSession();

  await prisma.notification.updateMany({
    where: { userId: session.user.id, readAt: null },
    data: { readAt: new Date() },
  });

  revalidateNotifications();
}

/** Marca como leída una notificación concreta del usuario autenticado. */
export async function markNotificationReadAction(
  formData: FormData,
): Promise<void> {
  const session = await requireSession();
  const id = String(formData.get("id") ?? "").trim();
  if (!id) return;

  await prisma.notification.updateMany({
    where: { id, userId: session.user.id, readAt: null },
    data: { readAt: new Date() },
  });

  revalidateNotifications();
}
