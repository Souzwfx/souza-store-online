import Link from "next/link";
import { ArrowRight, MessageCircle, Package, Sparkles } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { logoutAction } from "@/app/actions/auth";
import { formatBRL, formatDate } from "@/lib/utils";
import { StatusPill } from "@/components/ui/status-pill";

export const metadata = { title: "Minha conta" };

export default async function AccountPage() {
  const user = await requireUser();
  const [orders, totalSpent, conversation, notifications] = await Promise.all([
    prisma.order.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 3,
      include: { items: { take: 1 } },
    }),
    prisma.order.aggregate({
      where: { userId: user.id, paymentStatus: "APPROVED" },
      _sum: { totalCents: true },
    }),
    prisma.conversation.findFirst({
      where: { customerId: user.id },
      orderBy: { lastMessageAt: "desc" },
      include: { messages: { orderBy: { createdAt: "desc" }, take: 1 } },
    }),
    prisma.notification.findMany({
      where: { userId: user.id, readAt: null },
      orderBy: { createdAt: "desc" },
      take: 3,
    }),
  ]);

  return (
    <div>
      <p className="eyebrow">Minha conta</p>
      <h1 className="mt-3 text-4xl font-medium tracking-[-0.045em] md:text-5xl">
        Olá, {user.name.split(" ")[0]}<span className="font-display italic">.</span>
      </h1>
      <p className="mt-3 text-sm text-smoke">Tudo o que você comprou e conversou com a loja.</p>

      <div className="mt-8 grid gap-3 sm:grid-cols-3">
        <Link href="/conta/pedidos" className="group rounded-lg border border-white/10 bg-ink-soft p-5 transition-colors hover:border-white/20">
          <Package className="size-4 text-smoke" />
          <p className="mt-5 text-2xl font-medium">{formatBRL(totalSpent._sum.totalCents || 0)}</p>
          <p className="mt-1 text-[10px] tracking-[0.1em] text-smoke uppercase">Total em compras</p>
        </Link>
        <Link href="/conta/conversas" className="group rounded-lg border border-white/10 bg-ink-soft p-5 transition-colors hover:border-white/20">
          <MessageCircle className="size-4 text-smoke" />
          <p className="mt-5 text-2xl font-medium">{conversation ? "Ativo" : "Nenhum"}</p>
          <p className="mt-1 text-[10px] tracking-[0.1em] text-smoke uppercase">Atendimento</p>
        </Link>
        <div className="rounded-lg border border-white/10 bg-ink-soft p-5">
          <Sparkles className="size-4 text-smoke" />
          <p className="mt-5 text-2xl font-medium">{notifications.length}</p>
          <p className="mt-1 text-[10px] tracking-[0.1em] text-smoke uppercase">Novas notificações</p>
        </div>
      </div>

      <section className="mt-10">
        <div className="flex items-end justify-between gap-4 border-b border-white/10 pb-4">
          <h2 className="font-display text-3xl italic">Pedidos recentes</h2>
          <Link href="/conta/pedidos" className="flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.1em] text-smoke uppercase transition-colors hover:text-bone">
            Ver todos <ArrowRight className="size-3" />
          </Link>
        </div>

        {orders.length > 0 ? (
          <div className="divide-y divide-white/10">
            {orders.map((order) => (
              <Link key={order.id} href={`/pedido/${order.number}`} className="flex flex-col gap-3 py-5 transition-colors hover:bg-white/[0.02] sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-medium">{order.number}</p>
                  <p className="mt-1 text-[10px] text-smoke">
                    {formatDate(order.createdAt)} · {order.items[0]?.productName || "Pedido"}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <StatusPill status={order.status} />
                  <span className="text-sm">{formatBRL(order.totalCents)}</span>
                  <ArrowRight className="size-4 text-smoke" />
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="mt-6 rounded-lg border border-dashed border-white/15 p-8 text-center">
            <p className="text-sm text-smoke">Você ainda não fez nenhum pedido.</p>
            <Link href="/produtos" className="btn-primary mt-5">Ver catálogo</Link>
          </div>
        )}
      </section>

      {conversation ? (
        <section className="mt-10">
          <div className="flex items-end justify-between gap-4 border-b border-white/10 pb-4">
            <h2 className="font-display text-3xl italic">Última conversa</h2>
            <Link href="/conta/conversas" className="text-[10px] font-semibold tracking-[0.1em] text-smoke uppercase transition-colors hover:text-bone">
              Abrir conversas
            </Link>
          </div>
          <Link href={`/conta/conversas?c=${conversation.id}`} className="mt-5 block rounded-lg border border-white/10 bg-ink-soft p-5 transition-colors hover:border-white/20">
            <div className="flex justify-between gap-4">
              <p className="text-xs font-semibold">{conversation.subject || "Atendimento"}</p>
              <span className="text-[10px] text-smoke">{formatDate(conversation.lastMessageAt)}</span>
            </div>
            <p className="mt-2 line-clamp-1 text-xs text-smoke">
              {conversation.messages[0]?.body || "Sem mensagens recentes."}
            </p>
          </Link>
        </section>
      ) : null}

      <form action={logoutAction} className="mt-10 lg:hidden">
        <button type="submit" className="btn-ghost w-full">Sair da conta</button>
      </form>
    </div>
  );
}
