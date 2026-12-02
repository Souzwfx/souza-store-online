import { assertSameOrigin, getCurrentUser } from "@/lib/auth";
import {
  getConversationMessages,
  markConversationRead,
} from "@/lib/chat";
import { createChatMessage } from "@/lib/chat-messages";
import { jsonError, jsonOk, readJson } from "@/lib/api";
import { checkRateLimit } from "@/lib/rate-limit";
import { messageSchema } from "@/lib/validation";

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: Context) {
  const user = await getCurrentUser();
  if (!user) return jsonError("Não autenticado.", 401);

  const { id } = await context.params;
  const messages = await getConversationMessages(id, user);
  if (!messages) return jsonError("Conversa não encontrada.", 404);

  await markConversationRead(id, user);
  return jsonOk({ messages });
}

export async function POST(request: Request, context: Context) {
  if (!assertSameOrigin(request)) return jsonError("Origem inválida.", 403);

  const user = await getCurrentUser();
  if (!user) return jsonError("Não autenticado.", 401);

  const rate = checkRateLimit(`chat-send:${user.id}`, 40, 60 * 1000);
  if (!rate.allowed) return jsonError("Muitas mensagens em pouco tempo.", 429);

  const { id } = await context.params;
  const raw = await readJson(request);
  if (!raw || typeof raw !== "object") return jsonError("Mensagem inválida.");

  const parsed = messageSchema.safeParse({
    ...(raw as Record<string, unknown>),
    conversationId: id,
  });

  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message || "Mensagem inválida.");
  }

  const result = await createChatMessage({
    conversationId: id,
    user,
    type: parsed.data.type,
    body: parsed.data.body,
    productId: parsed.data.productId,
    attachmentId: parsed.data.attachmentId,
    clientMessageId: parsed.data.clientMessageId,
  });

  if ("error" in result) {
    const message =
      typeof result.error === "string" ? result.error : "Não foi possível enviar a mensagem.";
    return jsonError(message, result.status || 500);
  }
  return jsonOk({ message: result.message });
}
