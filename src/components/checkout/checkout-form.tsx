"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useActionState, useEffect, useMemo, useRef } from "react";
import { ArrowLeft, CreditCard, Loader2, Lock, QrCode, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/components/cart/cart-provider";
import { placeOrderAction, type CheckoutState } from "@/app/actions/orders";
import { formatBRL } from "@/lib/utils";

type Props = {
  user: { name: string; email: string };
  freeShippingMinCents: number;
  shippingFlatCents: number;
};

export function CheckoutForm({ user, freeShippingMinCents, shippingFlatCents }: Props) {
  const { items, subtotalCents, isReady, clearCart } = useCart();
  const [state, action, pending] = useActionState<CheckoutState, FormData>(
    placeOrderAction,
    undefined,
  );
  const router = useRouter();
  const completed = useRef(false);

  const hasPhysical = items.some((item) => item.productType !== "DIGITAL");
  const shipping = hasPhysical
    ? subtotalCents >= freeShippingMinCents
      ? 0
      : shippingFlatCents
    : 0;
  const total = subtotalCents + shipping;

  const serializedItems = useMemo(
    () => JSON.stringify(items.map((item) => ({ productId: item.productId, quantity: item.quantity }))),
    [items],
  );

  useEffect(() => {
    if (state?.success && state.orderNumber && !completed.current) {
      completed.current = true;
      clearCart();
      toast.success("Pedido registrado com sucesso.");
      router.push(`/pedido/${state.orderNumber}`);
      router.refresh();
    }
  }, [state, clearCart, router]);

  if (!isReady) {
    return <div className="py-20 text-center text-sm text-smoke">Carregando checkout...</div>;
  }

  if (items.length === 0 && !state?.success) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center text-center">
        <p className="font-display text-5xl italic text-white/20">Vazio.</p>
        <p className="mt-4 text-sm text-smoke">Adicione produtos antes de finalizar.</p>
        <Link href="/produtos" className="btn-primary mt-6">Ver catálogo</Link>
      </div>
    );
  }

  return (
    <form action={action} className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16">
      <input type="hidden" name="items" value={serializedItems} />

      <div className="space-y-8">
        {state?.error ? (
          <p className="rounded-md border border-red-400/20 bg-red-400/[0.07] px-4 py-3 text-xs leading-relaxed text-red-200">
            {state.error}
          </p>
        ) : null}

        <section>
          <div className="flex items-center gap-3 border-b border-white/10 pb-3">
            <span className="flex size-6 items-center justify-center rounded-full bg-bone text-[10px] font-bold text-ink">1</span>
            <h2 className="text-xs font-semibold tracking-[0.1em] uppercase">Contato</h2>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="customerName" className="mb-2 block text-[11px] text-smoke">Nome completo</label>
              <input id="customerName" name="customerName" defaultValue={user.name} required className="field h-11" />
            </div>
            <div>
              <label htmlFor="customerPhone" className="mb-2 block text-[11px] text-smoke">Telefone / WhatsApp</label>
              <input id="customerPhone" name="customerPhone" inputMode="tel" placeholder="(11) 99999-9999" className="field h-11" />
            </div>
          </div>

          <div className="mt-4">
            <label className="mb-2 block text-[11px] text-smoke">E-mail da conta</label>
            <div className="flex h-11 items-center rounded-lg border border-white/10 bg-white/[0.02] px-3 text-sm text-smoke">
              {user.email}
            </div>
            <p className="mt-1.5 text-[10px] text-smoke/70">
              A entrega digital e as atualizações do pedido serão enviadas para este e-mail.
            </p>
          </div>
        </section>

        {hasPhysical ? (
          <section>
            <div className="flex items-center gap-3 border-b border-white/10 pb-3">
              <span className="flex size-6 items-center justify-center rounded-full bg-bone text-[10px] font-bold text-ink">2</span>
              <h2 className="text-xs font-semibold tracking-[0.1em] uppercase">Endereço de entrega</h2>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-6">
              <div className="sm:col-span-4">
                <label htmlFor="shippingPostalCode" className="mb-2 block text-[11px] text-smoke">CEP</label>
                <input id="shippingPostalCode" name="shippingPostalCode" inputMode="numeric" autoComplete="postal-code" required className="field h-11" placeholder="00000-000" />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="shippingState" className="mb-2 block text-[11px] text-smoke">Estado</label>
                <input id="shippingState" name="shippingState" autoComplete="address-level1" required className="field h-11" placeholder="SP" />
              </div>
              <div className="sm:col-span-4">
                <label htmlFor="shippingLine1" className="mb-2 block text-[11px] text-smoke">Rua / avenida</label>
                <input id="shippingLine1" name="shippingLine1" autoComplete="address-line1" required className="field h-11" />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="shippingNumber" className="mb-2 block text-[11px] text-smoke">Número</label>
                <input id="shippingNumber" name="shippingNumber" required className="field h-11" />
              </div>
              <div className="sm:col-span-3">
                <label htmlFor="shippingComplement" className="mb-2 block text-[11px] text-smoke">Complemento</label>
                <input id="shippingComplement" name="shippingComplement" className="field h-11" placeholder="Apto, bloco..." />
              </div>
              <div className="sm:col-span-3">
                <label htmlFor="shippingCity" className="mb-2 block text-[11px] text-smoke">Cidade</label>
                <input id="shippingCity" name="shippingCity" autoComplete="address-level2" required className="field h-11" />
              </div>
            </div>
          </section>
        ) : (
          <section className="rounded-lg border border-white/10 bg-white/[0.02] p-5">
            <p className="text-xs font-semibold tracking-[0.08em] uppercase">Entrega digital</p>
            <p className="mt-2 text-xs leading-relaxed text-smoke">
              Este pedido contém somente produtos digitais. Não é necessário endereço.
              O acesso será enviado após a confirmação do pagamento.
            </p>
          </section>
        )}

        <section>
          <div className="flex items-center gap-3 border-b border-white/10 pb-3">
            <span className="flex size-6 items-center justify-center rounded-full bg-bone text-[10px] font-bold text-ink">3</span>
            <h2 className="text-xs font-semibold tracking-[0.1em] uppercase">Forma de pagamento</h2>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-white/10 bg-white/[0.02] p-4 transition-colors has-[:checked]:border-white/40 has-[:checked]:bg-white/[0.06]">
              <input type="radio" name="paymentMethod" value="PIX" required className="sr-only" />
              <QrCode className="size-5 text-smoke" />
              <div>
                <p className="text-xs font-semibold">Pix</p>
                <p className="mt-0.5 text-[10px] text-smoke">Aprovação rápida</p>
              </div>
            </label>
            <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-white/10 bg-white/[0.02] p-4 transition-colors has-[:checked]:border-white/40 has-[:checked]:bg-white/[0.06]">
              <input type="radio" name="paymentMethod" value="CARD" required className="sr-only" />
              <CreditCard className="size-5 text-smoke" />
              <div>
                <p className="text-xs font-semibold">Cartão de crédito</p>
                <p className="mt-0.5 text-[10px] text-smoke">Em até 3× sem juros</p>
              </div>
            </label>
          </div>

          <p className="mt-3 rounded-md border border-amber-300/15 bg-amber-300/[0.04] px-3 py-2.5 text-[10px] leading-relaxed text-amber-100/80">
            O pedido será registrado com status <strong>aguardando pagamento</strong>.
            A cobrança só será habilitada quando a conta do provedor de pagamentos for
            conectada ao site. Nenhum valor é cobrado agora.
          </p>
        </section>

        <section>
          <label htmlFor="notes" className="mb-2 block text-[11px] text-smoke">Observações do pedido (opcional)</label>
          <textarea id="notes" name="notes" rows={3} className="field resize-none" placeholder="Alguma informação que devemos saber?" />
        </section>

        <label className="flex items-start gap-2.5 text-[11px] leading-relaxed text-smoke">
          <input type="checkbox" required className="mt-0.5 size-4 shrink-0 accent-white" />
          <span>Confirmo que revisei os dados do pedido e aceito os termos da loja.</span>
        </label>
      </div>

      <aside className="lg:sticky lg:top-24 lg:self-start">
        <div className="rounded-lg border border-white/10 bg-ink-soft p-6">
          <h2 className="font-display text-3xl italic">Seu pedido</h2>

          <div className="mt-5 max-h-80 space-y-4 overflow-y-auto pr-1">
            {items.map((item) => (
              <div key={item.productId} className="flex justify-between gap-4 text-xs">
                <div className="min-w-0">
                  <p className="truncate font-medium text-bone">{item.name}</p>
                  <p className="mt-0.5 text-smoke">Qtd. {item.quantity}</p>
                </div>
                <span className="shrink-0 text-smoke">{formatBRL(item.priceCents * item.quantity)}</span>
              </div>
            ))}
          </div>

          <div className="mt-5 space-y-3 border-t border-white/10 pt-5 text-sm">
            <div className="flex justify-between text-smoke">
              <span>Subtotal</span><span className="text-bone">{formatBRL(subtotalCents)}</span>
            </div>
            <div className="flex justify-between text-smoke">
              <span>Frete</span>
              <span className={shipping === 0 ? "text-emerald-300" : "text-bone"}>
                {shipping === 0 ? "Grátis" : formatBRL(shipping)}
              </span>
            </div>
            <div className="flex items-baseline justify-between border-t border-white/10 pt-4">
              <span className="text-xs font-semibold tracking-[0.08em] uppercase">Total</span>
              <span className="text-2xl font-medium">{formatBRL(total)}</span>
            </div>
          </div>

          <button type="submit" disabled={pending} className="btn-primary mt-6 h-12 w-full">
            {pending ? <Loader2 className="size-4 animate-spin" /> : <><Lock className="size-4" /> Registrar pedido</>}
          </button>

          <div className="mt-4 flex items-start gap-2 text-[10px] leading-relaxed text-smoke">
            <ShieldCheck className="mt-0.5 size-3.5 shrink-0" />
            <span>Estoque e preços são validados novamente no servidor antes de confirmar.</span>
          </div>
        </div>

        <Link href="/carrinho" className="mt-5 flex items-center gap-2 text-[10px] font-semibold tracking-[0.1em] text-smoke uppercase transition-colors hover:text-bone">
          <ArrowLeft className="size-3.5" /> Voltar ao carrinho
        </Link>
      </aside>
    </form>
  );
}
