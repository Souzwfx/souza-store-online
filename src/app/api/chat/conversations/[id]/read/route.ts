import { assertSameOrigin, getCurrentUser } from "@/lib/auth";
import { markConversationRead } from "@/lib/chat";
import { jsonError, jsonOk } from "@/lib/api";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  if (!assertSameOrigin(request)) return jsonError("Origem inválida.", 403);
  const user = await getCurrentUser();
  if (!user) return jsonError("Não autenticado.", 401);

  const { id } = await context.params;
  const success = await markConversationRead(id, user);
  if (!success) return jsonError("Conversa não encontrada.", 404);

  return jsonOk({ ok: true });
}
