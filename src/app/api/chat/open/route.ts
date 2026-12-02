import { getCurrentUser, assertSameOrigin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  getConversationMessages,
  getOrCreateOpenConversation,
  markConversationRead,
} from "@/lib/chat";
import { emitChatEvent } from "@/lib/realtime-server";
import { jsonError, jsonOk, readJson } from "@/lib/api";
import { checkRateLimit } from "@/lib/rate-limit";

export async function POST(request: Request) {
  if (!assertSameOrigin(request)) return jsonError("Origem inválida.", 403);

  const user = await getCurrentUser();
  if (!user) return jsonError("Entre na sua conta para abrir o atendimento.", 401);

  const rate = checkRateLimit(`chat-open:${user.id}`, 20, 60 * 1000);
  if (!rate.allowed) return jsonError("Aguarde um instante antes de tentar novamente.", 429);

  const body = await readJson(request);
  const forceNew = Boolean(body && typeof body === "object" && (body as { forceNew?: boolean }).forceNew);

  if (forceNew) {
    const existing = await prisma.conversation.findUnique({
      where: { openKey: user.id },
      select: { id: true },
    });

    if (existing) {
      await prisma.conversation.update({
        where: { id: existing.id },
        data: {
          status: "CLOSED",
          openKey: null,
          lastMessageAt: new Date(),
          messages: {
            create: {
              senderRole: "SYSTEM",
              type: "SYSTEM",
              body: "Atendimento encerrado pelo cliente. Uma nova conversa foi iniciada.",
            },
          },
        },
      });
      emitChatEvent(
        "chat:status",
        { conversationId: existing.id, status: "CLOSED" },
        [`user:${user.id}`, "admins"],
      );
    }
  }

  const conversation = await getOrCreateOpenConversation(user.id);
  const messages = (await getConversationMessages(conversation.id, user)) ?? [];
  await markConversationRead(conversation.id, user);

  return jsonOk({
    conversation: {
      id: conversation.id,
      status: conversation.status,
      subject: conversation.subject,
    },
    messages,
  });
}
