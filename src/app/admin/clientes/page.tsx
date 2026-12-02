import Link from "next/link";
import { MessageCircle, Search, ShoppingBag } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatBRL, formatDate } from "@/lib/utils";

export const metadata = { title: "Clientes" };

export default async function AdminCustomersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const params = await searchParams;
  const q = params.q?.trim();

  const customers = await prisma.user.findMany({
    where: {
      role: "CUSTOMER",
      ...(q
        ? {
            OR: [
              { name: { contains: q } },
              { email: { contains: q } },
              { phone: { contains: q } },
            ],
          }
        : {}),
    },
    orderBy: { createdAt: "desc" },
    take: 100,
    include: {
      orders: {
        select: { totalCents: true, paymentStatus: true, createdAt: true },
        orderBy: { createdAt: "desc" },
      },
      conversations: {
        select: { id: true, status: true, adminUnreadCount: true, lastMessageAt: true },
        orderBy: { lastMessageAt: "desc" },
        take: 1,
      },
    },
  });

  return (
    <div>
      <p className="eyebrow">Relacionamento</p>
      <h1 className="mt-3 text-4xl font-medium tracking-[-0.045em]">Clientes</h1>
      <p className="mt-2 text-sm text-smoke">
        Contas cadastradas, histórico de compras e atendimentos.
      </p>

      <form action="/admin/clientes" className="mt-6 flex items-center gap-2 border-y border-white/10 py-4">
        <div className="relative max-w-sm flex-1">
          <Search className="absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-smoke" />
          <input name="q" defaultValue={q} placeholder="Buscar por nome, e-mail ou telefone..." className="field h-10 pl-9 text-xs" />
        </div>
        <button type="submit" className="btn-ghost h-10 px-4 py-0 text-[9px]">Buscar</button>
      </form>

      <div className="mt-5 overflow-x-auto rounded-xl border border-white/10">
        <table className="w-full min-w-[760px] border-collapse text-left">
          <thead>
            <tr className="border-b border-white/10 bg-white/[0.02] text-[9px] tracking-[0.12em] text-smoke uppercase">
              <th className="px-4 py-3 font-semibold">Cliente</th>
              <th className="px-4 py-3 font-semibold">Cadastro</th>
              <th className="px-4 py-3 font-semibold">Pedidos</th>
              <th className="px-4 py-3 font-semibold">Total pago</th>
              <th className="px-4 py-3 font-semibold">Atendimento</th>
              <th className="px-4 py-3 text-right font-semibold">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.06]">
            {customers.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-12 text-center text-xs text-smoke">Nenhum cliente encontrado.</td>
              </tr>
            ) : (
              customers.map((customer) => {
                const paid = customer.orders.filter((order) => order.paymentStatus === "APPROVED");
                const total = paid.reduce((sum, order) => sum + order.totalCents, 0);
                const conversation = customer.conversations[0];

                return (
                  <tr key={customer.id} className="transition-colors hover:bg-white/[0.02]">
                    <td className="px-4 py-3">
                      <p className="text-xs font-medium">{customer.name}</p>
                      <p className="mt-0.5 text-[9px] text-smoke">{customer.email}</p>
                      {customer.phone ? <p className="text-[9px] text-smoke">{customer.phone}</p> : null}
                    </td>
                    <td className="px-4 py-3 text-[10px] text-smoke">{formatDate(customer.createdAt)}</td>
                    <td className="px-4 py-3">
                      <span className="flex items-center gap-1.5 text-[11px]">
                        <ShoppingBag className="size-3 text-smoke" /> {customer.orders.length}
                      </span>
                      {customer.orders[0] ? (
                        <p className="mt-0.5 text-[9px] text-smoke">Último em {formatDate(customer.orders[0].createdAt)}</p>
                      ) : null}
                    </td>
                    <td className="px-4 py-3 text-[11px]">{formatBRL(total)}</td>
                    <td className="px-4 py-3">
                      {conversation ? (
                        <div>
                          <span className="text-[10px] text-smoke">
                            {conversation.status === "OPEN" ? "Aberto" : "Encerrado"}
                          </span>
                          {conversation.adminUnreadCount > 0 ? (
                            <span className="ml-2 rounded-full bg-bone px-1.5 py-0.5 text-[8px] font-bold text-ink">
                              {conversation.adminUnreadCount}
                            </span>
                          ) : null}
                        </div>
                      ) : (
                        <span className="text-[10px] text-smoke/60">Sem conversa</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          href={`/admin/pedidos?q=${encodeURIComponent(customer.email)}`}
                          className="rounded-md border border-white/10 px-2 py-1 text-[9px] text-smoke transition-colors hover:border-white/30 hover:text-bone"
                        >
                          Pedidos
                        </Link>
                        <Link
                          href={`/admin/conversas?cliente=${customer.id}`}
                          className="flex items-center gap-1 rounded-md border border-white/10 px-2 py-1 text-[9px] text-smoke transition-colors hover:border-white/30 hover:text-bone"
                        >
                          <MessageCircle className="size-3" /> Conversar
                        </Link>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <p className="mt-4 text-[10px] text-smoke/60">
        {customers.length} cliente(s) exibido(s). Dados pessoais são visíveis apenas no painel protegido.
      </p>
    </div>
  );
}
