import Link from "next/link";
import { notFound } from "next/navigation";
import { formatBRL, formatDateTime, ORDER_STATUS_LABELS } from "@/lib/utils";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { StatusPill } from "@/components/ui/status-pill";
import { ArrowLeft, CreditCard, MessageCircle } from "lucide-react";
import Image from "next/image";

type Params = Promise<{ number: string }>;

export async function OrderDetailView({ orderNumber }: { orderNumber: string }) {
  const user = await requireUser(`/pedido/${orderNumber}`);
  const order = await prisma.order.findFirst({
    where: { number: orderNumber, userId: user.id },
    include: {
      items: { orderBy: { id: "asc" } },
      payments: { orderBy: { createdAt: "desc" }, take: 1 },
    },
  });

  if (!order) notFound();

  return (
    <div>
      <Link
        href="/conta/pedidos"
        className="inline-flex items-center gap-2 text-[10px] font-semibold tracking-[0.1em] text-smoke uppercase transition-colors hover:text-bone"
      >
        <ArrowLeft className="size-3.5" /> Meus pedidos
      </Link>

      <div className="mt-6 flex flex-col gap-5 border-b border-white/10 pb-8 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Pedido</p>
          <h1 className="mt-3 text-4xl font-medium tracking-[-0.045em] md:text-5xl">{order.number}</h1>
          <p className="mt-2 text-xs text-smoke">Criado em {formatDateTime(order.createdAt)}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <StatusPill status={order.status} />
          <StatusPill status={order.paymentStatus} kind="payment" />
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
        <div>
          <div className="divide-y divide-white/10 border-y border-white/10">
            {order.items.map((item) => (
              <div key={item.id} className="flex gap-4 py-5">
                <div className="relative aspect-[4/5] w-20 shrink-0 overflow-hidden rounded-md border border-white/10 bg-ink-raised">
                  {item.imageUrl ? (
                    <Image src={item.imageUrl} alt={item.productName} fill sizes="80px" className="object-cover" />
                  ) : null}
                </div>
                <div className="flex min-w-0 flex-1 justify-between gap-4">
                  <div>
                    <p className="text-sm font-medium">{item.productName}</p>
                    <p className="mt-1 text-[10px] text-smoke">SKU {item.productSku} · Qtd. {item.quantity}</p>
                    {item.deliveryStatus === "DELIVERED" ? (
                      <p className="mt-2 inline-flex rounded-full border border-white/10 px-2 py-1 text-[8px] font-semibold tracking-[0.1em] text-smoke uppercase">
                        Entregue
                      </p>
                    ) : null}
                  </div>
                  <p className="shrink-0 text-sm">{formatBRL(item.totalCents)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <aside className="space-y-4">
          <div className="rounded-lg border border-white/10 bg-ink-soft p-5">
            <h2 className="text-[10px] font-bold tracking-[0.14em] text-smoke uppercase">Resumo</h2>
            <div className="mt-4 space-y-3 text-xs">
              <div className="flex justify-between text-smoke"><span>Subtotal</span><span className="text-bone">{formatBRL(order.subtotalCents)}</span></div>
              <div className="flex justify-between text-smoke"><span>Frete</span><span className="text-emerald-300">Grátis</span></div>
              {order.discountCents > 0 ? (
                <div className="flex justify-between text-smoke"><span>Desconto</span><span className="text-emerald-300">-{formatBRL(order.discountCents)}</span></div>
              ) : null}
              <div className="flex items-baseline justify-between border-t border-white/10 pt-4">
                <span className="text-[10px] font-bold tracking-[0.1em] uppercase">Total</span>
                <span className="text-xl font-medium">{formatBRL(order.totalCents)}</span>
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-white/10 bg-ink-soft p-5">
            <h2 className="text-[10px] font-bold tracking-[0.14em] text-smoke uppercase">Pagamento</h2>
            <div className="mt-4 flex items-center gap-2 text-xs">
              <CreditCard className="size-4 text-smoke" />
              <span>{order.paymentMethod === "PIX" ? "Pix" : "Cartão de crédito"}</span>
            </div>
            <p className="mt-3 text-[11px] leading-relaxed text-smoke">
              {order.paymentStatus === "APPROVED"
                ? "Pagamento confirmado. O pedido entrou na etapa de preparação."
                : "O pedido aguarda a confirmação do pagamento. Nenhum valor foi cobrado automaticamente."}
            </p>
          </div>

          <div className="rounded-lg border border-white/10 bg-ink-soft p-5">
            <h2 className="text-[10px] font-bold tracking-[0.14em] text-smoke uppercase">Status do pedido</h2>
            <p className="mt-3 text-xs leading-relaxed text-smoke">
              {ORDER_STATUS_LABELS[order.status] || order.status}. Atualizaremos esta
              página e enviaremos uma notificação a cada mudança.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default async function OrderPage({ params }: { params: Params }) {
  const { number } = await params;
  return (
    <div className="shell py-12 md:py-16">
      <OrderDetailView orderNumber={number} />
    </div>
  );
}