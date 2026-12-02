import "server-only";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import type {
  ChatMessage,
  ConversationSummary,
  ChatProduct,
} from "@/lib/chat-types";
import type { SessionUser } from "@/lib/auth";

export const messageInclude = {
  sender: { select: { id: true, name: true } },
  product: {
    select: {
      id: true,
      name: true,
      slug: true,
      priceCents: true,
      shortDescription: true,
      images: {
        select: { url: true },
        orderBy: { sortOrder: "asc" },
        take: 1,
      },
    },
  },
  attachment: {
    select: { id: true, fileName: true, mimeType: true, size: true },
  },
} satisfies Prisma.MessageInclude;

type MessageRecord = Prisma.MessageGetPayload<{ include: typeof messageInclude }>;

export function toMessageDTO(message: MessageRecord): ChatMessage {
  return {
    id: message.id,
    conversationId: message.conversationId,
    senderId: message.senderId,
    senderRole: message.senderRole,
    type: message.type,
    body: message.body,
    clientMessageId: message.clientMessageId,
    createdAt: message.createdAt.toISOString(),
    sender: message.sender,
    product: message.product
      ? ({
          id: message.product.id,
          name: message.product.name,
          slug: message.product.slug,
          priceCents: message.product.priceCents,
          shortDescription: message.product.shortDescription,
          imageUrl: message.product.images[0]?.url ?? null,
        } satisfies ChatProduct)
      : null,
    attachment: message.attachment
      ? {
          id: message.attachment.id,
          fileName: message.attachment.fileName,
          mimeType: message.attachment.mimeType,
          size: message.attachment.size,
          url: `/api/chat/files/${message.attachment.id}`,
        }
      : null,
  };
}

export async function assertConversationAccess(conversationId: string, user: SessionUser) {
  const conversation = await prisma.conversation.findUnique({
    where: { id: conversationId },
    select: { id: true, customerId: true, status: true, subject: true },
  });
  if (!conversation) return null;
  if (user.role !== "ADMIN" && conversation.customerId !== user.id) return null;
  return conversation;
}

export async function getOrCreateOpenConversation(userId: string) {
  return prisma.conversation.upsert({
    where: { openKey: userId },
    update: {},
    create: {
      customerId: userId,
      openKey: userId,
      status: "OPEN",
      subject: "Atendimento",
    },
  });
}

export async function getConversationMessages(conversationId: string, user: SessionUser) {
  const conversation = await assertConversationAccess(conversationId, user);
  if (!conversation) return null;

  const messages = await prisma.message.findMany({
    where: { conversationId },
    include: messageInclude,
    orderBy: { createdAt: "asc" },
    take: 200,
  });

  return messages.map(toMessageDTO);
}

export async function getCustomerConversations(userId: string): Promise<ConversationSummary[]> {
  const conversations = await prisma.conversation.findMany({
    where: { customerId: userId },
    orderBy: { lastMessageAt: "desc" },
    take: 50,
    include: {
      customer: { select: { id: true, name: true, email: true } },
      messages: {
        orderBy: { createdAt: "desc" },
        take: 1,
        select: { body: true, type: true, senderRole: true, createdAt: true },
      },
    },
  });

  return conversations.map((conversation) => ({
    id: conversation.id,
    status: conversation.status,
    subject: conversation.subject,
    lastMessageAt: conversation.lastMessageAt.toISOString(),
    adminUnreadCount: conversation.adminUnreadCount,
    customerUnreadCount: conversation.customerUnreadCount,
    customer: conversation.customer,
    lastMessage: conversation.messages[0]
      ? {
          body: conversation.messages[0].body,
          type: conversation.messages[0].type,
          senderRole: conversation.messages[0].senderRole,
          createdAt: conversation.messages[0].createdAt.toISOString(),
        }
      : null,
  }));
}

export async function getAdminConversations(query?: string): Promise<ConversationSummary[]> {
  const conversations = await prisma.conversation.findMany({
    where: query
      ? {
          OR: [
            { subject: { contains: query } },
            { customer: { name: { contains: query } } },
            { customer: { email: { contains: query } } },
          ],
        }
      : undefined,
    orderBy: { lastMessageAt: "desc" },
    take: 100,
    include: {
      customer: { select: { id: true, name: true, email: true } },
      messages: {
        orderBy: { createdAt: "desc" },
        take: 1,
        select: { body: true, type: true, senderRole: true, createdAt: true },
      },
    },
  });

  return conversations.map((conversation) => ({
    id: conversation.id,
    status: conversation.status,
    subject: conversation.subject,
    lastMessageAt: conversation.lastMessageAt.toISOString(),
    adminUnreadCount: conversation.adminUnreadCount,
    customerUnreadCount: conversation.customerUnreadCount,
    customer: conversation.customer,
    lastMessage: conversation.messages[0]
      ? {
          body: conversation.messages[0].body,
          type: conversation.messages[0].type,
          senderRole: conversation.messages[0].senderRole,
          createdAt: conversation.messages[0].createdAt.toISOString(),
        }
      : null,
  }));
}

export async function markConversationRead(conversationId: string, user: SessionUser) {
  const conversation = await assertConversationAccess(conversationId, user);
  if (!conversation) return false;

  if (user.role === "ADMIN") {
    await prisma.conversation.update({
      where: { id: conversationId },
      data: { adminUnreadCount: 0, adminLastReadAt: new Date() },
    });
  } else {
    await prisma.conversation.update({
      where: { id: conversationId },
      data: { customerUnreadCount: 0, customerLastReadAt: new Date() },
    });
  }
  return true;
}
