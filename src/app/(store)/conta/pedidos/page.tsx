import Link from "next/link";
import { ArrowRight, Package } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatBRL, formatDate } from "@/lib/utils";
import { StatusPill } from "@/components/ui/status-pill";

export const metadata = { title: "Meus pedidos" };

export default async function OrdersPage() {
  const user = await requireUser("/conta/pedidos");
  const orders = await prisma.order.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    include: { items: true },
  });

  return (
    <div>
      <p className="eyebrow">Histórico</p>
      <h1 className="mt-3 text-4xl font-medium tracking-[-0.045em]">Meus pedidos</h1>
      <p className="mt-3 text-sm text-smoke">
        Acompanhe pagamentos, entregas e detalhes de cada compra.
      </p>

      {orders.length === 0 ? (
        <div className="mt-8 rounded-lg border border-dashed border-white/15 p-10 text-center">
          <Package className="mx-auto size-7 text-smoke" strokeWidth={1.5} />
          <p className="mt-4 font-display text-3xl italic">Nenhum pedido ainda.</p>
          <p className="mx-auto mt-2 max-w-xs text-xs leading-relaxed text-smoke">
            Quando você fizer sua primeira compra, ela aparecerá aqui com todo o
            histórico de status.
          </p>
          <Link href="/produtos" className="btn-primary mt-6">Explorar catálogo</Link>
        </div>
      ) : (
        <div className="mt-8 space-y-3">
          {orders.map((order) => (
            <Link
              key={order.id}
              href={`/pedido/${order.number}`}
              className="group block rounded-lg border border-white/10 bg-ink-soft p-5 transition-colors hover:border-white/20"
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-medium">{order.number}</p>
                    <StatusPill status={order.status} />
                  </div>
                  <p className="mt-2 text-[11px] text-smoke">
                    {formatDate(order.createdAt)} · {order.items.length} item(ns)
                  </p>
                  <p className="mt-1 truncate text-xs text-smoke">
                    {order.items.map((item) => item.productName).join(", ")}
                  </p>
                </div>
                <div className="flex items-center justify-between gap-6 sm:justify-end">
                  <div className="text-right">
                    <p className="text-sm font-medium">{formatBRL(order.totalCents)}</p>
                    <p className="mt-0.5 text-[10px] text-smoke">
                      {order.paymentStatus === "APPROVED" ? "Pago" : "Aguardando pagamento"}
                    </p>
                  </div>
                  <ArrowRight className="size-4 text-smoke transition-transform group-hover:translate-x-1" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
