import type {
  ModerationStatus,
  ReportStatus,
  ReportTargetType,
} from "@mh/database";

export const reportLabels: Record<ReportStatus, string> = {
  OPEN: "Abierto",
  REVIEWING: "En revisión",
  RESOLVED: "Resuelto",
  DISMISSED: "Descartado",
};

export const reportTargetLabels: Record<ReportTargetType, string> = {
  PROPERTY: "Vivienda",
  USER: "Cuenta",
  MESSAGE: "Mensaje",
};

export const propertyDecisions = [
  {
    value: "APPROVED",
    label: "Aprobar",
    description:
      "Permite que la vivienda aparezca en el catálogo si está disponible.",
  },
  {
    value: "REJECTED",
    label: "Rechazar",
    description:
      "El anunciante podrá corregir la publicación y enviarla de nuevo.",
  },
] as const;

const reportDecisions = [
  {
    value: "REVIEWING",
    label: "Marcar en revisión",
    description: "Mantiene el reporte en la bandeja de pendientes.",
  },
  {
    value: "RESOLVED",
    label: "Resolver",
    description: "Cierra el caso como atendido.",
  },
  {
    value: "DISMISSED",
    label: "Descartar",
    description: "Cierra el reporte sin tomar medidas sobre su contenido.",
  },
] as const;

export function propertyReviewChoices(status: ModerationStatus) {
  if (status === "APPROVED") {
    return [
      {
        value: "WITHDRAWN",
        label: "Retirar del catálogo",
        description:
          "Oculta la publicación y permite al anunciante corregirla y enviarla de nuevo.",
      },
    ] as const;
  }
  return status === "PENDING_REVIEW" ? propertyDecisions : [];
}

export function reportReviewChoices(status: ReportStatus) {
  if (status === "OPEN") return reportDecisions;
  if (status === "REVIEWING") return reportDecisions.slice(1);
  return [];
}
