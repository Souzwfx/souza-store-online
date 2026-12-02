import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CreditCard, Mail, MapPin, MessageCircle, Package, UserRound } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { StatusPill } from "@/components/ui/status-pill";
import { OrderStatusForm } from "@/components/admin/order-status-form";
import { DeliverDigitalButton } from "@/components/admin/deliver-digital-button";
import { formatBRL, formatDateTime } from "@/lib/utils";

export default async function AdminOrderPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      user: { select: { id: true, name: true, email: true, phone: true, createdAt: true } },
      items: {
        orderBy: { id: "asc" },
        include: {
          deliveries: { orderBy: { createdAt: "desc" }, include: { sentBy: { select: { name: true } } } },
        },
      },
      payments: { orderBy: { createdAt: "desc" } },
      emailLogs: { orderBy: { createdAt: "desc" }, take: 10 },
      stockMovements: { orderBy: { createdAt: "desc" } },
    },
  });

  if (!order) notFound();

  const canDeliver =
    order.paymentStatus === "APPROVED" &&
    ["PAID", "PROCESSING", "SHIPPED", "COMPLETED"].includes(order.status);

  return (
    <div>
      <Link href="/admin/pedidos" className="flex w-fit items-center gap-1.5 text-[10px] font-semibold tracking-[0.08em] text-smoke uppercase transition-colors hover:text-bone">
        <ArrowLeft className="size-3.5" /> Pedidos
      </Link>

      <div className="mt-4 flex flex-col gap-4 border-b border-white/10 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Pedido</p>
          <h1 className="mt-2 text-3xl font-medium tracking-[-0.04em] md:text-4xl">{order.number}</h1>
          <p className="mt-2 text-xs text-smoke">Criado em {formatDateTime(order.createdAt)}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <StatusPill status={order.status} />
          <StatusPill status={order.paymentStatus} kind="payment" />
        </div>
      </div>

      <div className="mt-6 grid gap-5 xl:grid-cols-[1.4fr_0.6fr]">
        <div className="space-y-5">
          <section className="rounded-xl border border-white/10 bg-ink-soft">
            <div className="border-b border-white/10 px-5 py-4">
              <h2 className="text-xs font-semibold tracking-[0.1em] uppercase">Itens do pedido</h2>
            </div>
            <div className="divide-y divide-white/[0.07]">
              {order.items.map((item) => {
                const delivered = item.deliveryStatus === "DELIVERED";
                const image = item.imageUrl;

                return (
                  <div key={item.id} className="px-5 py-4">
                    <div className="flex gap-3">
                      <div className="relative aspect-[4/5] w-14 shrink-0 overflow-hidden rounded-md border border-white/10 bg-ink-raised">
                        {image ? (
                          <Image src={image} alt={item.productName} fill sizes="56px" className="object-cover" />
                        ) : (
                          <Package className="absolute inset-0 m-auto size-4 text-smoke" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-xs font-medium">{item.productName}</p>
                            <p className="mt-0.5 text-[9px] text-smoke">
                              SKU {item.productSku} · {item.quantity} × {formatBRL(item.unitPriceCents)}
                            </p>
                          </div>
                          <p className="shrink-0 text-xs font-medium">{formatBRL(item.totalCents)}</p>
                        </div>

                        {item.productType === "DIGITAL" ? (
                          <div className="mt-2">
                            <span
                              className={
                                delivered
                                  ? "inline-flex rounded-full border border-emerald-300/25 bg-emerald-300/[0.07] px-2 py-0.5 text-[8px] font-bold tracking-[0.08em] text-emerald-200 uppercase"
                                  : "inline-flex rounded-full border border-amber-300/25 bg-amber-300/[0.07] px-2 py-0.5 text-[8px] font-bold tracking-[0.08em] text-amber-200 uppercase"
                              }
                            >
                              {delivered ? "Entregue" : "Entrega pendente"}
                            </span>
                            <DeliverDigitalButton itemId={item.id} delivered={delivered} canDeliver={canDeliver} />
                            {item.deliveries.length > 0 ? (
                              <div className="mt-2 space-y-1">
                                {item.deliveries.map((delivery) => (
                                  <p key={delivery.id} className="text-[9px] text-smoke">
                                    {delivery.status === "SENT" ? "Enviado" : "Falhou"} em{" "}
                                    {delivery.sentAt ? formatDateTime(delivery.sentAt) : formatDateTime(delivery.createdAt)}
                                    {delivery.sentBy ? ` por ${delivery.sentBy.name}` : ""}
                                    {delivery.error ? ` — ${delivery.error.slice(0, 120)}` : ""}
                                  </p>
                                ))}
                              </div>
                            ) : null}
                          </div>
                        ) : (
                          <p className="mt-1 text-[9px] text-smoke">Produto físico — envio pelo endereço cadastrado.</p>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="border-t border-white/10 px-5 py-4">
              <div className="ml-auto max-w-xs space-y-2 text-xs">
                <div className="flex justify-between text-smoke"><span>Subtotal</span><span className="text-bone">{formatBRL(order.subtotalCents)}</span></div>
                <div className="flex justify-between text-smoke"><span>Frete</span><span className="text-bone">{order.shippingCents === 0 ? "Grátis" : formatBRL(order.shippingCents)}</span></div>
                {order.discountCents > 0 ? (
                  <div className="flex justify-between text-smoke"><span>Desconto</span><span className="text-emerald-300">-{formatBRL(order.discountCents)}</span></div>
                ) : null}
                <div className="flex justify-between border-t border-white/10 pt-2 text-sm font-semibold">
                  <span>Total</span><span>{formatBRL(order.totalCents)}</span>
                </div>
              </div>
            </div>
          </section>

          <section className="rounded-xl border border-white/10 bg-ink-soft p-5">
            <h2 className="text-xs font-semibold tracking-[0.1em] uppercase">Movimentações de estoque</h2>
            {order.stockMovements.length === 0 ? (
              <p className="mt-3 text-xs text-smoke">Nenhuma movimentação vinculada.</p>
            ) : (
              <div className="mt-3 divide-y divide-white/[0.07]">
                {order.stockMovements.map((movement) => (
                  <div key={movement.id} className="flex justify-between py-2 text-[10px]">
                    <span className="text-smoke">{movement.reason} · {movement.note || "Sem observação"}</span>
                    <span className={movement.delta > 0 ? "text-emerald-300" : "text-red-300"}>
                      {movement.delta > 0 ? "+" : ""}{movement.delta}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        <aside className="space-y-4">
          <section className="rounded-xl border border-white/10 bg-ink-soft p-5">
            <h2 className="flex items-center gap-2 text-xs font-semibold tracking-[0.1em] uppercase">
              <UserRound className="size-4 text-smoke" /> Cliente
            </h2>
            <p className="mt-3 text-xs font-medium">{order.user.name}</p>
            <p className="mt-0.5 text-[10px] text-smoke">{order.customerEmail}</p>
            {order.customerPhone ? <p className="mt-0.5 text-[10px] text-smoke">{order.customerPhone}</p> : null}
            <div className="mt-3 flex flex-wrap gap-2">
              <Link href={`/admin/clientes?q=${encodeURIComponent(order.customerEmail)}`} className="text-[9px] font-semibold tracking-[0.06em] text-smoke uppercase underline underline-offset-4 hover:text-bone">
                Ver cliente
              </Link>
              <Link href="/admin/conversas" className="flex items-center gap-1 text-[9px] font-semibold tracking-[0.06em] text-smoke uppercase underline underline-offset-4 hover:text-bone">
                <MessageCircle className="size-3" /> Conversas
              </Link>
            </div>
          </section>

          <section className="rounded-xl border border-white/10 bg-ink-soft p-5">
            <h2 className="flex items-center gap-2 text-xs font-semibold tracking-[0.1em] uppercase">
              <CreditCard className="size-4 text-smoke" /> Pagamento
            </h2>
            <p className="mt-3 text-xs">{order.paymentMethod === "PIX" ? "Pix" : "Cartão de crédito"}</p>
            {order.payments.map((payment) => (
              <p key={payment.id} className="mt-1 text-[9px] text-smoke">
                {payment.provider} · {payment.status} · {formatBRL(payment.amountCents)}
              </p>
            ))}
            {order.paidAt ? <p className="mt-2 text-[10px] text-emerald-300">Pago em {formatDateTime(order.paidAt)}</p> : null}
            <OrderStatusForm orderId={order.id} status={order.status} />
          </section>

          {false ? (
            <section className="rounded-xl border border-white/10 bg-ink-soft p-5">
              <h2 className="flex items-center gap-2 text-xs font-semibold tracking-[0.1em] uppercase">
                <MapPin className="size-4 text-smoke" /> Entrega
              </h2>
              <p className="mt-3 text-[11px] leading-relaxed text-smoke">
                {order.shippingName}<br />
                {order.shippingLine1}, {order.shippingNumber}
                {order.shippingComplement ? ` — ${order.shippingComplement}` : ""}<br />
                {order.shippingCity} — {order.shippingState}<br />
                CEP {order.shippingPostalCode}<br />
                {order.shippingCountry}
              </p>
            </section>
          ) : null}

          {order.notes ? (
            <section className="rounded-xl border border-white/10 bg-ink-soft p-5">
              <h2 className="text-xs font-semibold tracking-[0.1em] uppercase">Observações</h2>
              <p className="mt-2 text-[11px] leading-relaxed text-smoke">{order.notes}</p>
            </section>
          ) : null}

          <section className="rounded-xl border border-white/10 bg-ink-soft p-5">
            <h2 className="flex items-center gap-2 text-xs font-semibold tracking-[0.1em] uppercase">
              <Mail className="size-4 text-smoke" /> E-mails do pedido
            </h2>
            {order.emailLogs.length === 0 ? (
              <p className="mt-3 text-[10px] text-smoke">Nenhum e-mail registrado.</p>
            ) : (
              <div className="mt-3 divide-y divide-white/[0.07]">
                {order.emailLogs.map((log) => (
                  <div key={log.id} className="py-2">
                    <p className="text-[10px] text-bone-soft">{log.subject}</p>
                    <p className="mt-0.5 text-[9px] text-smoke">
                      {log.status === "SENT" ? "Enviado" : log.status === "FAILED" ? "Falhou" : "Pendente"} ·{" "}
                      {log.recipient} · {formatDateTime(log.createdAt)}
                    </p>
                    {log.error ? <p className="mt-0.5 text-[9px] leading-relaxed text-red-300/80">{log.error.slice(0, 140)}</p> : null}
                  </div>
                ))}
              </div>
            )}
            <Link href="/admin/configuracoes" className="mt-3 inline-block text-[9px] font-semibold tracking-[0.06em] text-smoke uppercase underline underline-offset-4 hover:text-bone">
              Configurar e-mail
            </Link>
          </section>
        </aside>
      </div>
    </div>
  );
}
