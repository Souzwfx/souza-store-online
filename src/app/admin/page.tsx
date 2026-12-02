import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Boxes,
  MessageCircle,
  Package,
  TrendingUp,
  Users,
  Wallet,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatBRL, formatDateTime } from "@/lib/utils";
import { StatusPill } from "@/components/ui/status-pill";

export default async function AdminDashboardPage() {
  "use cache";
  const [
    revenue,
    orderCount,
    pendingOrders,
    customerCount,
    openConversations,
    unreadMessages,
    lowStockProducts,
    recentOrders,
    recentAudit,
    digitalPending,
  ] = await Promise.all([
    prisma.order.aggregate({
      where: { paymentStatus: "APPROVED" },
      _sum: { totalCents: true },
      _count: true,
    }),
    prisma.order.count(),
    prisma.order.count({ where: { status: "PENDING" } }),
    prisma.user.count({ where: { role: "CUSTOMER" } }),
    prisma.conversation.count({ where: { status: "OPEN" } }),
    prisma.conversation.aggregate({ where: { status: "OPEN" }, _sum: { adminUnreadCount: true } }),
    prisma.product.findMany({
      where: { status: "ACTIVE", productType: "PHYSICAL" },
      select: { id: true, name: true, stock: true, lowStockThreshold: true, sku: true },
      orderBy: { stock: "asc" },
      take: 5,
    }),
    prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      take: 6,
      include: { user: { select: { name: true, email: true } } },
    }),
    prisma.auditLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 6,
      include: { actor: { select: { name: true } } },
    }),
    prisma.orderItem.count({
      where: {
        deliveryStatus: "PENDING",
        order: { paymentStatus: "APPROVED" },
      },
    }),
  ]);

  const topLowStock = lowStockProducts.filter((product) => product.stock <= product.lowStockThreshold);

  const cards = [
    {
      label: "Receita confirmada",
      value: formatBRL(revenue._sum.totalCents || 0),
      hint: `${revenue._count} pedido(s) pago(s)`,
      icon: Wallet,
      href: "/admin/pedidos?status=PAID",
    },
    {
      label: "Pedidos",
      value: String(orderCount),
      hint: `${pendingOrders} aguardando pagamento`,
      icon: Package,
      href: "/admin/pedidos",
    },
    {
      label: "Clientes",
      value: String(customerCount),
      hint: "Contas de clientes",
      icon: Users,
      href: "/admin/clientes",
    },
    {
      label: "Atendimentos",
      value: String(openConversations),
      hint: `${unreadMessages._sum.adminUnreadCount || 0} mensagem(ns) não lida(s)`,
      icon: MessageCircle,
      href: "/admin/conversas",
    },
  ];

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Painel administrativo</p>
          <h1 className="mt-3 text-4xl font-medium tracking-[-0.045em] md:text-5xl">
            Visão geral<span className="font-display italic">.</span>
          </h1>
          <p className="mt-3 text-sm text-smoke">
            Tudo o que acontece na loja agora — vendas, estoque e atendimento.
          </p>
        </div>
        <Link href="/admin/produtos/novo" className="btn-primary h-10 w-fit px-4 py-0 text-[10px]">
          <Boxes className="size-4" /> Novo produto
        </Link>
      </div>

      <div className="mt-8 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(({ label, value, hint, icon: Icon, href }) => (
          <Link
            key={label}
            href={href}
            className="group rounded-xl border border-white/10 bg-ink-soft p-5 transition-colors hover:border-white/25"
          >
            <div className="flex items-center justify-between">
              <Icon className="size-4 text-smoke" strokeWidth={1.7} />
              <ArrowUpRight className="size-3.5 text-smoke opacity-0 transition-opacity group-hover:opacity-100" />
            </div>
            <p className="mt-5 text-2xl font-medium tracking-tight">{value}</p>
            <p className="mt-1 text-[10px] font-semibold tracking-[0.1em] text-smoke uppercase">{label}</p>
            <p className="mt-2 text-[10px] text-smoke/70">{hint}</p>
          </Link>
        ))}
      </div>

      {digitalPending > 0 ? (
        <div className="mt-4 flex flex-col gap-3 rounded-xl border border-amber-300/20 bg-amber-300/[0.05] p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs leading-relaxed text-amber-100/90">
            <strong>{digitalPending} entrega(s) digital(is)</strong> de pedidos pagos aguardam envio.
            A entrega deve ser feita manualmente pelo pedido, após a confirmação do pagamento.
          </p>
          <Link href="/admin/pedidos?status=PAID" className="btn-ghost h-9 shrink-0 px-3 py-0 text-[9px]">
            Ver pedidos pagos
          </Link>
        </div>
      ) : null}

      <div className="mt-8 grid gap-4 xl:grid-cols-[1.35fr_0.65fr]">
        <section className="rounded-xl border border-white/10 bg-ink-soft">
          <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
            <h2 className="text-xs font-semibold tracking-[0.08em] uppercase">Pedidos recentes</h2>
            <Link href="/admin/pedidos" className="flex items-center gap-1 text-[10px] text-smoke transition-colors hover:text-bone">
              Ver todos <ArrowRight className="size-3" />
            </Link>
          </div>

          {recentOrders.length === 0 ? (
            <p className="px-5 py-10 text-center text-xs text-smoke">Nenhum pedido ainda.</p>
          ) : (
            <div className="divide-y divide-white/[0.07]">
              {recentOrders.map((order) => (
                <Link
                  key={order.id}
                  href={`/admin/pedidos/${order.id}`}
                  className="flex flex-col gap-2 px-5 py-4 transition-colors hover:bg-white/[0.02] sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-xs font-semibold">{order.number}</p>
                      <StatusPill status={order.status} />
                    </div>
                    <p className="mt-1 truncate text-[10px] text-smoke">
                      {order.user.name} · {formatDateTime(order.createdAt)}
                    </p>
                  </div>
                  <div className="flex items-center justify-between gap-4 sm:justify-end">
                    <span className="text-xs font-medium">{formatBRL(order.totalCents)}</span>
                    <ArrowRight className="size-3.5 text-smoke" />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        <div className="space-y-4">
          <section className="rounded-xl border border-white/10 bg-ink-soft">
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
              <h2 className="text-xs font-semibold tracking-[0.08em] uppercase">Estoque baixo</h2>
              <Link href="/admin/estoque" className="text-[10px] text-smoke hover:text-bone">
                Gerenciar
              </Link>
            </div>
            {topLowStock.length === 0 ? (
              <p className="flex items-center gap-2 px-5 py-6 text-xs text-smoke">
                <TrendingUp className="size-4 text-emerald-300" /> Estoque saudável.
              </p>
            ) : (
              <div className="divide-y divide-white/[0.07]">
                {topLowStock.map((product) => (
                  <div key={product.id} className="flex items-center justify-between gap-3 px-5 py-3">
                    <div className="min-w-0">
                      <p className="truncate text-[11px] font-medium">{product.name}</p>
                      <p className="text-[9px] text-smoke">SKU {product.sku}</p>
                    </div>
                    <span
                      className={
                        product.stock <= 0
                          ? "shrink-0 rounded-full bg-red-400/10 px-2 py-0.5 text-[9px] font-semibold text-red-300"
                          : "shrink-0 rounded-full bg-amber-300/10 px-2 py-0.5 text-[9px] font-semibold text-amber-200"
                      }
                    >
                      {product.stock <= 0 ? "Esgotado" : `${product.stock} un.`}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="rounded-xl border border-white/10 bg-ink-soft">
            <div className="border-b border-white/10 px-5 py-4">
              <h2 className="text-xs font-semibold tracking-[0.08em] uppercase">Últimas ações</h2>
            </div>
            {recentAudit.length === 0 ? (
              <p className="px-5 py-6 text-xs text-smoke">Nenhuma ação registrada.</p>
            ) : (
              <div className="divide-y divide-white/[0.07]">
                {recentAudit.map((log) => (
                  <div key={log.id} className="px-5 py-3">
                    <p className="text-[10px] font-medium text-bone-soft">{log.action}</p>
                    <p className="mt-0.5 text-[9px] text-smoke">
                      {log.actor?.name || "Sistema"} · {formatDateTime(log.createdAt)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>

      <p className="mt-6 text-[10px] leading-relaxed text-smoke/60">
        Valores de receita consideram apenas pedidos com pagamento aprovado. Nenhum
        pagamento é confirmado automaticamente enquanto o provedor não estiver conectado.
      </p>
    </div>
  );
}
