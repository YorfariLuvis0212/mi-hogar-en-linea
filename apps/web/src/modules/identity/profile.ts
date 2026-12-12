import { prisma } from "@mh/database";

/** Datos del perfil que alimentan el modal de edición y el resumen de cuenta. */
export async function getPanelProfile(userId: string) {
  return prisma.user.findUniqueOrThrow({
    where: { id: userId },
    select: {
      accountType: true,
      intent: true,
      legalName: true,
      nit: true,
      companyAddress: true,
      bio: true,
      city: true,
      neighborhood: true,
      verifiedAt: true,
      status: true,
      termsAcceptedAt: true,
      createdAt: true,
    },
  });
}

export type PanelProfile = Awaited<ReturnType<typeof getPanelProfile>>;
