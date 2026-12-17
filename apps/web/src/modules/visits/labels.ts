/**
 * Tipos y etiquetas de visitas sin dependencias de servidor.
 *
 * Los componentes cliente (como el modal de detalle) importan desde aquí para
 * no arrastrar Prisma al bundle del navegador.
 */
export type VisitItem = {
  id: string;
  propertyId: string;
  propertyTitle: string;
  propertyCover: string | null;
  status: string;
  scheduledAt: string | null;
  notes: string | null;
  createdAt: string;
  counterpartName: string;
  direction: "requested" | "received";
};

export const VISIT_STATUS_LABELS: Record<string, string> = {
  REQUESTED: "Solicitada",
  ACCEPTED: "Aceptada",
  REJECTED: "Rechazada",
  CANCELLED: "Cancelada",
  COMPLETED: "Realizada",
};
