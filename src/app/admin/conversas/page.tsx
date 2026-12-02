import { getAdminConversations } from "@/lib/chat";
import { prisma } from "@/lib/prisma";
import { AdminChatInbox } from "@/components/admin/admin-chat-inbox";

export const metadata = { title: "Conversas" };

export default async function AdminConversationsPage({
  searchParams,
}: {
  searchParams: Promise<{ c?: string; cliente?: string }>;
}) {
  const params = await searchParams;
  const conversations = await getAdminConversations();

  const initialId =
    params.c && conversations.some((c) => c.id === params.c)
      ? params.c
      : params.cliente
        ? conversations.find((c) => c.customer.id === params.cliente)?.id
        : undefined;

  let pendingCustomer: { id: string; name: string; email: string } | null = null;
  if (params.cliente && !conversations.some((c) => c.customer.id === params.cliente)) {
    pendingCustomer = await prisma.user.findFirst({
      where: { id: params.cliente, role: "CUSTOMER" },
      select: { id: true, name: true, email: true },
    });
  }

  return (
    <div>
      <div className="mb-6">
        <p className="eyebrow">Atendimento</p>
        <h1 className="mt-2 text-3xl font-medium tracking-[-0.04em] text-bone">Conversas</h1>
        <p className="mt-2 text-sm text-smoke">
          Responda clientes em tempo real, envie arquivos e produtos, e acompanhe o histórico de
          compras.
        </p>
      </div>
      <AdminChatInbox
        initialConversations={conversations}
        initialId={initialId}
        pendingCustomer={pendingCustomer}
      />
    </div>
  );
}
