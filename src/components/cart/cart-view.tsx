"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Minus, Plus, ShieldCheck, Trash2 } from "lucide-react";
import { useCart } from "@/components/cart/cart-provider";
import { formatBRL } from "@/lib/utils";

export function CartView({ freeShippingMinCents, shippingFlatCents }: { freeShippingMinCents: number; shippingFlatCents: number }) {
  const { items, count, subtotalCents, updateQuantity, removeItem, clearCart, isReady } = useCart();

  if (!isReady) {
    return <div className="py-24 text-center text-sm text-smoke">Carregando carrinho...</div>;
  }

  if (items.length === 0) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center py-16 text-center">
        <p className="font-display text-6xl italic text-white/15">Vazio.</p>
        <h1 className="mt-5 text-3xl font-medium tracking-[-0.04em]">Seu carrinho está vazio.</h1>
        <p className="mt-3 max-w-sm text-sm leading-relaxed text-smoke">
          Explore a seleção da casa e encontre algo que faça sentido para você.
        </p>
        <Link href="/produtos" className="btn-primary mt-8">
          Ver catálogo
          <ArrowRight className="size-4" />
        </Link>
      </div>
    );
  }

  // Loja digital-only: todos os itens são digitais, frete sempre grátis
  const allDigital = true;
  const shipping = 0;
  const total = subtotalCents + shipping;
  const missingForFreeShipping = Math.max(0, freeShippingMinCents - subtotalCents);

  return (
    <div className="grid gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:gap-16">
      <div>
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <p className="text-[10px] font-semibold tracking-[0.14em] text-smoke uppercase">
            {count} item{count === 1 ? "" : "s"}
          </p>
          <button
            type="button"
            onClick={clearCart}
            className="text-[10px] font-medium text-smoke transition-colors hover:text-bone"
          >
            Limpar carrinho
          </button>
        </div>

        <div className="divide-y divide-white/10">
          {items.map((item) => (
            <article key={item.productId} className="flex gap-4 py-6 sm:gap-6">
              <Link
                href={`/produtos/${item.slug}`}
                className="relative aspect-[4/5] w-24 shrink-0 overflow-hidden rounded-md border border-white/10 bg-ink-raised sm:w-32"
              >
                {item.imageUrl ? (
                  <Image src={item.imageUrl} alt={item.name} fill sizes="128px" className="object-cover" />
                ) : null}
              </Link>

              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[9px] font-semibold tracking-[0.14em] text-smoke uppercase">
                      Digital
                    </p>
                    <Link
                      href={`/produtos/${item.slug}`}
                      className="mt-1 block text-sm font-medium text-bone transition-colors hover:text-white sm:text-base"
                    >
                      {item.name}
                    </Link>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeItem(item.productId)}
                    aria-label={`Remover ${item.name}`}
                    className="flex size-8 shrink-0 items-center justify-center text-smoke transition-colors hover:text-red-300"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>

                <p className="mt-2 text-sm text-smoke">{formatBRL(item.priceCents)}</p>

                <div className="mt-auto flex items-end justify-between gap-3 pt-4">
                  <div className="flex h-9 items-center rounded-md border border-white/15">
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                      aria-label="Diminuir quantidade"
                      className="flex size-9 items-center justify-center text-smoke transition-colors hover:text-bone"
                    >
                      <Minus className="size-3" />
                    </button>
                    <span className="w-7 text-center text-xs font-semibold">{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                      disabled={item.quantity >= item.stock}
                      aria-label="Aumentar quantidade"
                      className="flex size-9 items-center justify-center text-smoke transition-colors hover:text-bone disabled:opacity-30"
                    >
                      <Plus className="size-3" />
                    </button>
                  </div>
                  <p className="text-sm font-semibold">{formatBRL(item.priceCents * item.quantity)}</p>
                </div>
              </div>
            </article>
          ))}
        </div>

        <Link
          href="/produtos"
          className="mt-6 inline-flex items-center gap-2 text-[10px] font-semibold tracking-[0.12em] text-smoke uppercase transition-colors hover:text-bone"
        >
          <ArrowLeft className="size-3.5" /> Continuar comprando
        </Link>
      </div>

      <aside className="lg:sticky lg:top-24 lg:self-start">
        <div className="rounded-lg border border-white/10 bg-ink-soft p-6">
          <h2 className="font-display text-3xl italic">Resumo</h2>

          <div className="mt-6 space-y-3 text-sm">
            <div className="flex justify-between gap-4 text-smoke">
              <span>Subtotal</span>
              <span className="text-bone">{formatBRL(subtotalCents)}</span>
            </div>
            <div className="flex justify-between gap-4 text-smoke">
              <span>Entrega digital</span>
              <span className={shipping === 0 ? "text-emerald-300" : "text-bone"}>
                {shipping === 0 ? "Grátis" : formatBRL(shipping)}
              </span>
            </div>
            {!allDigital && missingForFreeShipping > 0 ? (
              <p className="rounded-md bg-white/[0.04] px-3 py-2 text-[10px] leading-relaxed text-smoke">
                Faltam {formatBRL(missingForFreeShipping)} para o frete grátis.
              </p>
            ) : null}
          </div>

          <div className="mt-5 flex items-baseline justify-between border-t border-white/10 pt-5">
            <span className="text-xs font-semibold tracking-[0.08em] uppercase">Total</span>
            <span className="text-2xl font-medium">{formatBRL(total)}</span>
          </div>
          <p className="mt-1 text-right text-[10px] text-smoke">
            ou 3× de {formatBRL(Math.ceil(total / 3))} sem juros
          </p>

          <Link href="/checkout" className="btn-primary mt-6 h-12 w-full">
            Finalizar compra
            <ArrowRight className="size-4" />
          </Link>

          <div className="mt-5 flex items-start gap-2 text-[10px] leading-relaxed text-smoke">
            <ShieldCheck className="mt-0.5 size-3.5 shrink-0" />
            <span>Seus dados são validados e processados com segurança no servidor.</span>
          </div>
        </div>

        <p className="mt-4 px-1 text-[10px] leading-relaxed text-smoke/70">
          O frete final e a disponibilidade são confirmados no checkout. Nenhum
          pagamento é cobrado sem a sua confirmação.
        </p>
      </aside>
    </div>
  );
}
