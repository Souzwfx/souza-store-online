import { requireUser } from "@/lib/auth";
import { getCustomerConversations } from "@/lib/chat";
import { CustomerConversationsView } from "@/components/chat/customer-conversations-view";

export const metadata = { title: "Minhas conversas" };

export default async function ConversationsPage({
  searchParams,
}: {
  searchParams: Promise<{ c?: string }>;
}) {
  const user = await requireUser("/conta/conversas");
  const params = await searchParams;
  const conversations = await getCustomerConversations(user.id);

  return (
    <div>
      <p className="eyebrow">Atendimento</p>
      <h1 className="mt-3 text-4xl font-medium tracking-[-0.045em]">Minhas conversas</h1>
      <p className="mt-3 max-w-xl text-sm leading-relaxed text-smoke">
        Histórico completo e privado do seu atendimento com a loja. Você pode enviar
        mensagens, arquivos e acompanhar cada resposta.
      </p>

      <div className="mt-7">
        <CustomerConversationsView
          initialConversations={conversations}
          initialId={params.c}
        />
      </div>
    </div>
  );
}
