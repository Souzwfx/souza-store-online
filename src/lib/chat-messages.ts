import "server-only";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import type { SessionUser } from "@/lib/auth";
import { emitChatEvent } from "@/lib/realtime-server";
import { messageInclude, toMessageDTO } from "@/lib/chat";

type Input = {
  conversationId: string;
  user: SessionUser;
  type: "TEXT" | "PRODUCT" | "IMAGE" | "FILE";
  body?: string;
  productId?: string;
  attachmentId?: string;
  clientMessageId?: string;
};

export async function createChatMessage(input: Input) {
  const conversation = await prisma.conversation.findUnique({
    where: { id: input.conversationId },
    select: { id: true, customerId: true, status: true },
  });

  if (!conversation) return { error: "Conversa não encontrada." as const, status: 404 };
  if (input.user.role !== "ADMIN" && conversation.customerId !== input.user.id) {
    return { error: "Acesso negado." as const, status: 403 };
  }
  if (conversation.status !== "OPEN") {
    return { error: "Esta conversa está encerrada." as const, status: 409 };
  }
  if (input.type === "PRODUCT" && input.user.role !== "ADMIN") {
    return { error: "Somente a loja pode enviar produtos." as const, status: 403 };
  }
  if (input.type === "TEXT" && !input.body?.trim()) {
    return { error: "Escreva uma mensagem." as const, status: 400 };
  }
  if (input.type === "PRODUCT" && !input.productId) {
    return { error: "Selecione um produto." as const, status: 400 };
  }
  if ((input.type === "IMAGE" || input.type === "FILE") && !input.attachmentId) {
    return { error: "Arquivo inválido." as const, status: 400 };
  }

  if (input.productId) {
    const product = await prisma.product.findFirst({
      where: { id: input.productId, status: "ACTIVE" },
      select: { id: true },
    });
    if (!product) return { error: "Produto indisponível." as const, status: 400 };
  }

  if (input.attachmentId) {
    const attachment = await prisma.attachment.findFirst({
      where: { id: input.attachmentId, uploaderId: input.user.id },
      select: { id: true },
    });
    if (!attachment) return { error: "Arquivo não encontrado." as const, status: 400 };
  }

  try {
    const message = await prisma.$transaction(async (tx) => {
      const created = await tx.message.create({
        data: {
          conversationId: conversation.id,
          senderId: input.user.id,
          senderRole: input.user.role,
          type: input.type,
          body: input.body?.trim() || null,
          productId: input.productId || null,
          attachmentId: input.attachmentId || null,
          clientMessageId: input.clientMessageId || null,
        },
        include: messageInclude,
      });

      await tx.conversation.update({
        where: { id: conversation.id },
        data:
          input.user.role === "ADMIN"
            ? {
                lastMessageAt: created.createdAt,
                customerUnreadCount: { increment: 1 },
                adminUnreadCount: 0,
                adminLastReadAt: created.createdAt,
              }
            : {
                lastMessageAt: created.createdAt,
                adminUnreadCount: { increment: 1 },
                customerUnreadCount: 0,
                customerLastReadAt: created.createdAt,
              },
      });

      if (input.user.role === "ADMIN") {
        await tx.notification.create({
          data: {
            userId: conversation.customerId,
            type: "CHAT",
            title: "Nova mensagem da loja",
            message: created.body || "Você recebeu um novo arquivo da loja.",
            link: "/conta/conversas",
          },
        });
      }

      return created;
    });

    const dto = toMessageDTO(message);
    emitChatEvent("chat:message", dto, [
      `user:${conversation.customerId}`,
      "admins",
    ]);

    return { message: dto };
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002" &&
      input.clientMessageId
    ) {
      const existing = await prisma.message.findUnique({
        where: {
          conversationId_clientMessageId: {
            conversationId: conversation.id,
            clientMessageId: input.clientMessageId,
          },
        },
        include: messageInclude,
      });
      if (existing) return { message: toMessageDTO(existing) };
    }
    console.error("Erro ao salvar mensagem", error);
    return { error: "Não foi possível enviar a mensagem." as const, status: 500 };
  }
}
