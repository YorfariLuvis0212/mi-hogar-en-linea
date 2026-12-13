import { prisma } from "@mh/database";

export type ActivityDay = {
  date: string;
  label: string;
  messages: number;
  visits: number;
};

const dayKey = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/Bogota",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

const dayLabel = new Intl.DateTimeFormat("es-CO", {
  timeZone: "America/Bogota",
  weekday: "short",
});

/**
 * Mensajes recibidos y visitas recibidas por día durante los últimos `days`
 * días. Se calcula con datos reales; si no hay movimiento, la serie va en cero.
 */
export async function loadActivityForUser(
  userId: string,
  days = 7,
): Promise<ActivityDay[]> {
  // Colombia no aplica horario de verano: el día empieza a las 00:00 -05:00.
  // Se construye desde la fecha de Bogotá para no depender de la zona del servidor.
  const today = dayKey.format(new Date());
  const start = new Date(
    Date.parse(`${today}T00:00:00-05:00`) - (days - 1) * 86_400_000,
  );

  const [messages, visits] = await Promise.all([
    prisma.message.findMany({
      where: {
        createdAt: { gte: start },
        senderId: { not: userId },
        conversation: { participants: { some: { userId } } },
      },
      select: { createdAt: true },
    }),
    prisma.visit.findMany({
      where: { createdAt: { gte: start }, hostId: userId },
      select: { createdAt: true },
    }),
  ]);

  const buckets = new Map<string, ActivityDay>();
  for (let index = 0; index < days; index += 1) {
    const date = new Date(start.getTime() + index * 86_400_000);
    const key = dayKey.format(date);
    buckets.set(key, {
      date: key,
      label: dayLabel.format(date).replace(".", ""),
      messages: 0,
      visits: 0,
    });
  }

  for (const message of messages) {
    const bucket = buckets.get(dayKey.format(message.createdAt));
    if (bucket) bucket.messages += 1;
  }
  for (const visit of visits) {
    const bucket = buckets.get(dayKey.format(visit.createdAt));
    if (bucket) bucket.visits += 1;
  }

  return [...buckets.values()];
}
