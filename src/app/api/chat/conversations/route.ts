import { getCurrentUser } from "@/lib/auth";
import { getCustomerConversations } from "@/lib/chat";
import { jsonError, jsonOk } from "@/lib/api";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return jsonError("Não autenticado.", 401);

  const conversations = await getCustomerConversations(user.id);
  return jsonOk({ conversations });
}
