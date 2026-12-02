import { assertSameOrigin, requireAdminApi } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  getAdminConversations,
  getOrCreateOpenConversation,
  getConversationMessages,
  markConversationRead,
} from "@/lib/chat";
import { jsonError, jsonOk, readJson } from "@/lib/api";

export async function GET(request: Request) {
  const admin = await requireAdminApi();
  if (!admin) return jsonError("Acesso negado.", 403);

  const query = new URL(request.url).searchParams.get("q")?.trim() || undefined;
  const conversations = await getAdminConversations(query);
  return jsonOk({ conversations });
}

export async function POST(request: Request) {
  if (!assertSameOrigin(request)) return jsonError("Origem inválida.", 403);

  const admin = await requireAdminApi();
  if (!admin) return jsonError("Acesso negado.", 403);

  const body = await readJson(request);
  const customerId = typeof body?.customerId === "string" ? body.customerId : "";
  if (!customerId) return jsonError("Selecione um cliente.");

  const customer = await prisma.user.findFirst({
    where: { id: customerId, role: "CUSTOMER" },
    select: { id: true, name: true },
  });
  if (!customer) return jsonError("Cliente não encontrado.", 404);

  const conversation = await getOrCreateOpenConversation(customerId);
  const messages = (await getConversationMessages(conversation.id, admin)) ?? [];
  await markConversationRead(conversation.id, admin);

  return jsonOk({
    conversation: {
      id: conversation.id,
      status: conversation.status,
      subject: conversation.subject,
    },
    messages,
  });
}
