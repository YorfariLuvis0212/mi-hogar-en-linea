const currencyFormatter = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "COP",
  // Los cánones de arriendo se manejan en pesos enteros; los centavos solo
  // añaden ruido y ensanchan la cifra dentro de las tarjetas.
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

const dateFormatter = new Intl.DateTimeFormat("es-CO", {
  dateStyle: "medium",
  timeZone: "America/Bogota",
});

const dateTimeFormatter = new Intl.DateTimeFormat("es-CO", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "America/Bogota",
});

const listTimeFormatter = new Intl.DateTimeFormat("es-CO", {
  timeStyle: "short",
  timeZone: "America/Bogota",
});

const listDayFormatter = new Intl.DateTimeFormat("es-CO", {
  day: "numeric",
  month: "short",
  timeZone: "America/Bogota",
});

const listShortDateFormatter = new Intl.DateTimeFormat("es-CO", {
  year: "numeric",
  month: "2-digit",
  day: "numeric",
  timeZone: "America/Bogota",
});

const listDayKeyFormatter = new Intl.DateTimeFormat("en-CA", {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  timeZone: "America/Bogota",
});

export function formatCurrency(value: number | string): string {
  const numeric = typeof value === "string" ? Number(value) : value;
  if (!Number.isFinite(numeric)) return "—";
  return currencyFormatter.format(numeric);
}

export function formatDate(value: Date | string): string {
  const date = typeof value === "string" ? new Date(value) : value;
  return dateFormatter.format(date);
}

export function formatDateTime(value: Date | string): string {
  const date = typeof value === "string" ? new Date(value) : value;
  return dateTimeFormatter.format(date);
}

const relativeFormatter = new Intl.RelativeTimeFormat("es-CO", {
  numeric: "auto",
});

/** “hace 5 min”, “ayer”, “hace 3 días”; fechas viejas vuelven al formato corto. */
export function formatRelative(
  value: Date | string,
  now: Date = new Date(),
): string {
  const date = typeof value === "string" ? new Date(value) : value;
  const seconds = Math.round((date.getTime() - now.getTime()) / 1000);
  const absolute = Math.abs(seconds);
  if (absolute < 60) return "ahora";
  if (absolute < 3600) {
    return relativeFormatter.format(Math.round(seconds / 60), "minute");
  }
  if (absolute < 86_400) {
    return relativeFormatter.format(Math.round(seconds / 3600), "hour");
  }
  if (absolute < 604_800) {
    return relativeFormatter.format(Math.round(seconds / 86_400), "day");
  }
  return formatDate(date);
}

export function formatListTimestamp(
  value: Date | string,
  now: Date = new Date(),
): string {
  const date = typeof value === "string" ? new Date(value) : value;
  const day = listDayKeyFormatter.format(date);
  const today = listDayKeyFormatter.format(now);
  if (day === today) return listTimeFormatter.format(date);
  if (day.slice(0, 4) === today.slice(0, 4)) return listDayFormatter.format(date);
  return listShortDateFormatter.format(date);
}
