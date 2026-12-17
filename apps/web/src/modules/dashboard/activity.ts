import { prisma } from "@mh/database";

export type ActivityDay = {
  date: string;
  label: string;
  messages: number;
  visits: number;
};

export type ActivityReport = {
  days: ActivityDay[];
  total: number;
  previousTotal: number;
  /** Fechas en formato YYYY-MM-DD de Bogotá. */
  from: string;
  to: string;
};

const dayMs = 86_400_000;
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
 * días, más el total del periodo anterior de igual duración para comparar.
 */
export async function loadActivityForUser(
  userId: string,
  days = 7,
): Promise<ActivityReport> {
  // Colombia no aplica horario de verano: el día empieza a las 00:00 -05:00.
  // Se construye desde la fecha de Bogotá para no depender de la zona del servidor.
  const today = dayKey.format(new Date());
  const start = new Date(
    Date.parse(`${today}T00:00:00-05:00`) - (days - 1) * dayMs,
  );
  const previousStart = new Date(start.getTime() - days * dayMs);

  const [messages, visits] = await Promise.all([
    prisma.message.findMany({
      where: {
        createdAt: { gte: previousStart },
        senderId: { not: userId },
        conversation: { participants: { some: { userId } } },
      },
      select: { createdAt: true },
    }),
    prisma.visit.findMany({
      where: { createdAt: { gte: previousStart }, hostId: userId },
      select: { createdAt: true },
    }),
  ]);

  const buckets = new Map<string, ActivityDay>();
  for (let index = 0; index < days; index += 1) {
    const date = new Date(start.getTime() + index * dayMs);
    const key = dayKey.format(date);
    buckets.set(key, {
      date: key,
      label: dayLabel.format(date).replace(".", ""),
      messages: 0,
      visits: 0,
    });
  }

  let total = 0;
  let previousTotal = 0;
  for (const message of messages) {
    if (message.createdAt < start) {
      previousTotal += 1;
      continue;
    }
    const bucket = buckets.get(dayKey.format(message.createdAt));
    if (bucket) {
      bucket.messages += 1;
      total += 1;
    }
  }
  for (const visit of visits) {
    if (visit.createdAt < start) {
      previousTotal += 1;
      continue;
    }
    const bucket = buckets.get(dayKey.format(visit.createdAt));
    if (bucket) {
      bucket.visits += 1;
      total += 1;
    }
  }

  return {
    days: [...buckets.values()],
    total,
    previousTotal,
    from: dayKey.format(start),
    to: today,
  };
}
