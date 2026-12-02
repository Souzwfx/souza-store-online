import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { StatusPill } from "@/components/ui/status-pill";
import { cn, formatBRL, formatDateTime } from "@/lib/utils";

export const metadata = { title: "Pedidos" };

const FILTERS = [
  { value: "", label: "Todos" },
  { value: "PENDING", label: "Aguardando" },
  { value: "PAID", label: "Pagos" },
  { value: "PROCESSING", label: "Preparação" },
  { value: "COMPLETED", label: "Concluídos" },
  { value: "CANCELLED", label: "Cancelados" },
];

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string }>;
}) {
  const params = await searchParams;
  const q = params.q?.trim();
  const status = params.status || "";

  const [orders, groups] = await Promise.all([
    prisma.order.findMany({
      where: {
        ...(status ? { status } : {}),
        ...(q
          ? {
              OR: [
                { number: { contains: q } },
                { customerName: { contains: q } },
                { customerEmail: { contains: q } },
              ],
            }
          : {}),
      },
      orderBy: { createdAt: "desc" },
      include: {
        user: { select: { name: true, email: true } },
        items: { select: { id: true, quantity: true, productName: true, deliveryStatus: true } },
      },
      take: 100,
    }),
    prisma.order.groupBy({ by: ["status"], _count: true }),
  ]);

  return (
    <div>
      <p className="eyebrow">Vendas</p>
      <h1 className="mt-3 text-4xl font-medium tracking-[-0.045em]">Pedidos</h1>
      <p className="mt-2 text-sm text-smoke">
        Acompanhe pagamentos, entregas e o histórico de cada cliente.
      </p>

      <div className="mt-6 flex flex-col gap-3 border-y border-white/10 py-4 lg:flex-row lg:items-center lg:justify-between">
        <form action="/admin/pedidos" className="flex flex-1 items-center gap-2">
          <div className="relative max-w-sm flex-1">
            <Search className="absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-smoke" />
            <input name="q" defaultValue={q} placeholder="Nº do pedido, cliente ou e-mail..." className="field h-10 pl-9 text-xs" />
          </div>
          {status ? <input type="hidden" name="status" value={status} /> : null}
          <button type="submit" className="btn-ghost h-10 px-4 py-0 text-[9px]">Buscar</button>
        </form>

        <div className="flex flex-wrap gap-1.5">
          {FILTERS.map((filter) => (
            <Link
              key={filter.value}
              href={`/admin/pedidos${filter.value ? `?status=${filter.value}` : ""}`}
              className={cn(
                "rounded-full border px-3 py-1.5 text-[9px] font-semibold tracking-[0.06em] uppercase transition-colors",
                status === filter.value
                  ? "border-bone bg-bone text-ink"
                  : "border-white/12 text-smoke hover:border-white/30 hover:text-bone",
              )}
            >
              {filter.label}
              {filter.value ? (
                <span className="ml-1.5 opacity-60">
                  {groups.find((group) => group.status === filter.value)?._count || 0}
                </span>
              ) : null}
            </Link>
          ))}
        </div>
      </div>

      <div className="mt-5 overflow-x-auto rounded-xl border border-white/10">
        <table className="w-full min-w-[880px] border-collapse text-left">
          <thead>
            <tr className="border-b border-white/10 bg-white/[0.02] text-[9px] tracking-[0.12em] text-smoke uppercase">
              <th className="px-4 py-3 font-semibold">Pedido</th>
              <th className="px-4 py-3 font-semibold">Cliente</th>
              <th className="px-4 py-3 font-semibold">Itens</th>
              <th className="px-4 py-3 font-semibold">Total</th>
              <th className="px-4 py-3 font-semibold">Pagamento</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.06]">
            {orders.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-12 text-center text-xs text-smoke">
                  Nenhum pedido encontrado.
                </td>
              </tr>
            ) : (
              orders.map((order) => (
                <tr key={order.id} className="transition-colors hover:bg-white/[0.02]">
                  <td className="px-4 py-3">
                    <Link href={`/admin/pedidos/${order.id}`} className="text-xs font-semibold hover:underline">
                      {order.number}
                    </Link>
                    <p className="mt-0.5 text-[9px] text-smoke">{formatDateTime(order.createdAt)}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-[11px]">{order.user.name}</p>
                    <p className="text-[9px] text-smoke">{order.customerEmail}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-[11px]">{order.items.reduce((sum, item) => sum + item.quantity, 0)} un.</p>
                    <p className="mt-0.5 max-w-40 truncate text-[9px] text-smoke">
                      {order.items.map((item) => item.productName).join(", ")}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-[11px] font-medium">{formatBRL(order.totalCents)}</td>
                  <td className="px-4 py-3">
                    <StatusPill status={order.paymentStatus} kind="payment" />
                  </td>
                  <td className="px-4 py-3">
                    <StatusPill status={order.status} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      href={`/admin/pedidos/${order.id}`}
                      aria-label={`Abrir pedido ${order.number}`}
                      className="inline-flex size-8 items-center justify-center rounded-md border border-white/10 text-smoke transition-colors hover:border-white/30 hover:text-bone"
                    >
                      <ArrowRight className="size-3.5" />
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <p className="mt-4 text-[10px] text-smoke/60">
        {orders.length} pedido(s) exibido(s). A entrega digital aparece no detalhe do pedido.
      </p>
    </div>
  );
}
