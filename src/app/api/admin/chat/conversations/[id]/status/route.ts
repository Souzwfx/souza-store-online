import { prisma } from "@/lib/prisma";
import { assertSameOrigin, requireAdminApi } from "@/lib/auth";
import { jsonError, jsonOk, readJson } from "@/lib/api";
import { emitChatEvent } from "@/lib/realtime-server";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  if (!assertSameOrigin(request)) return jsonError("Origem inválida.", 403);

  const admin = await requireAdminApi();
  if (!admin) return jsonError("Acesso negado.", 403);

  const { id } = await context.params;
  const body = await readJson(request);
  const status = body?.status;

  if (status !== "OPEN" && status !== "CLOSED") {
    return jsonError("Status inválido.");
  }

  const conversation = await prisma.conversation.findUnique({
    where: { id },
    select: { id: true, customerId: true, status: true },
  });
  if (!conversation) return jsonError("Conversa não encontrada.", 404);

  if (status === "OPEN") {
    const existingOpen = await prisma.conversation.findUnique({
      where: { openKey: conversation.customerId },
      select: { id: true },
    });
    if (existingOpen && existingOpen.id !== conversation.id) {
      return jsonError("O cliente já possui outro atendimento aberto.", 409);
    }
  }

  await prisma.conversation.update({
    where: { id },
    data: {
      status,
      openKey: status === "OPEN" ? conversation.customerId : null,
      lastMessageAt: new Date(),
      messages: {
        create: {
          senderId: admin.id,
          senderRole: "ADMIN",
          type: "SYSTEM",
          body:
            status === "CLOSED"
              ? "Atendimento encerrado pela loja. Você pode iniciar uma nova conversa quando precisar."
              : "Atendimento reaberto pela loja.",
        },
      },
    },
  });

  emitChatEvent(
    "chat:status",
    { conversationId: id, status },
    [`user:${conversation.customerId}`, "admins"],
  );

  return jsonOk({ status });
}
