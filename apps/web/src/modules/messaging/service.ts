import { prisma } from "@mh/database";

export type ConversationSummary = {
  id: string;
  propertyId: string;
  propertyTitle: string;
  otherParticipant: { id: string; name: string; image: string | null } | null;
  lastMessage: string | null;
  lastMessageAt: string | null;
  unreadCount: number;
};

export type ConversationMessage = {
  id: string;
  body: string;
  createdAt: string;
  senderId: string;
  senderName: string;
  isMine: boolean;
};

export type ConversationView = {
  id: string;
  propertyId: string;
  propertyTitle: string;
  propertyCover: string | null;
  propertyPrice: string;
  neighborhood: string;
  city: string;
  participants: { id: string; name: string; image: string | null }[];
  messages: ConversationMessage[];
};

/** El usuario debe pertenecer a la conversación para poder leerla. */
export async function isParticipant(
  conversationId: string,
  userId: string,
): Promise<boolean> {
  const row = await prisma.conversationParticipant.findUnique({
    where: { conversationId_userId: { conversationId, userId } },
    select: { id: true },
  });
  return Boolean(row);
}

export async function loadInbox(userId: string, limit?: number) {
  const [rows, unread] = await Promise.all([
    prisma.conversation.findMany({
      where: { participants: { some: { userId } } },
      orderBy: [{ updatedAt: "desc" }, { id: "asc" }],
      take: limit,
      include: {
        property: { select: { id: true, title: true } },
        participants: {
          include: { user: { select: { id: true, name: true, image: true } } },
        },
        messages: { orderBy: [{ createdAt: "desc" }, { id: "desc" }], take: 1 },
      },
    }),
    prisma.$queryRaw<{ conversationId: string; total: number }[]>`
      SELECT m."conversationId", count(*)::int AS total
      FROM conversation_participants p
      JOIN messages m ON m."conversationId" = p."conversationId"
      WHERE p."userId" = ${userId} AND m."senderId" <> p."userId"
        AND (p."lastReadAt" IS NULL OR m."createdAt" > p."lastReadAt")
      GROUP BY m."conversationId"
    `,
  ]);
  const totals = new Map(
    unread.map(({ conversationId, total }) => [conversationId, total]),
  );
  const conversations: ConversationSummary[] = rows.map((row) => {
    const other = row.participants.find(
      (participant) => participant.userId !== userId,
    );
    return {
      id: row.id,
      propertyId: row.propertyId,
      propertyTitle: row.property.title,
      otherParticipant: other?.user ?? null,
      lastMessage: row.messages[0]?.body ?? null,
      lastMessageAt: row.messages[0]?.createdAt.toISOString() ?? null,
      unreadCount: totals.get(row.id) ?? 0,
    };
  });
  return {
    conversations,
    unreadMessages: unread.reduce((sum, { total }) => sum + total, 0),
  };
}

export async function listConversationsForUser(
  userId: string,
): Promise<ConversationSummary[]> {
  return (await loadInbox(userId)).conversations;
}

export async function getConversationView(
  conversationId: string,
  userId: string,
): Promise<ConversationView | null> {
  const row = await prisma.conversation.findFirst({
    where: { id: conversationId, participants: { some: { userId } } },
    include: {
      property: {
        select: {
          id: true,
          title: true,
          neighborhood: true,
          city: true,
          price: true,
          media: {
            orderBy: { position: "asc" },
            take: 1,
            select: { url: true },
          },
        },
      },
      participants: {
        include: { user: { select: { id: true, name: true, image: true } } },
      },
      messages: {
        orderBy: { createdAt: "asc" },
        include: { sender: { select: { id: true, name: true } } },
      },
    },
  });

  if (!row) return null;

  return {
    id: row.id,
    propertyId: row.propertyId,
    propertyTitle: row.property.title,
    propertyCover: row.property.media[0]?.url ?? null,
    propertyPrice: row.property.price.toString(),
    neighborhood: row.property.neighborhood,
    city: row.property.city,
    participants: row.participants.map((participant) => ({
      id: participant.user.id,
      name: participant.user.name,
      image: participant.user.image,
    })),
    messages: row.messages.map((message) => ({
      id: message.id,
      body: message.body,
      createdAt: message.createdAt.toISOString(),
      senderId: message.senderId,
      senderName: message.sender.name,
      isMine: message.senderId === userId,
    })),
  };
}

export async function markConversationRead(
  conversationId: string,
  userId: string,
): Promise<void> {
  await prisma.conversationParticipant.updateMany({
    where: { conversationId, userId },
    data: { lastReadAt: new Date() },
  });
}

/** Busca una conversación existente entre el interesado y el propietario. */
export async function findConversation(
  propertyId: string,
  buyerId: string,
): Promise<{ id: string; ownerId: string } | null> {
  const property = await prisma.property.findUnique({
    where: { id: propertyId },
    select: { ownerId: true },
  });
  if (!property) return null;

  const conversation = await prisma.conversation.findFirst({
    where: { propertyId, participants: { some: { userId: buyerId } } },
    select: { id: true },
  });

  return conversation
    ? { id: conversation.id, ownerId: property.ownerId }
    : null;
}
