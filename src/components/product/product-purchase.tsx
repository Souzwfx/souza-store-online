"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Minus, Plus, ShoppingBag } from "lucide-react";
import { useCart } from "@/components/cart/cart-provider";
import { cn } from "@/lib/utils";

type Props = {
  product: {
    id: string;
    slug: string;
    name: string;
    priceCents: number;
    imageUrl: string | null;
    stock: number;
  };
  lowStockThreshold: number;
};

export function ProductPurchase({ product, lowStockThreshold }: Props) {
  const [quantity, setQuantity] = useState(1);
  const { addItem } = useCart();
  const router = useRouter();
  const soldOut = product.stock <= 0;
  const max = Math.min(product.stock, 20);

  const item = {
    productId: product.id,
    slug: product.slug,
    name: product.name,
    priceCents: product.priceCents,
    imageUrl: product.imageUrl,
    stock: product.stock,
  };

  function add() {
    if (soldOut) return;
    addItem(item, quantity);
  }

  function buyNow() {
    if (soldOut) return;
    addItem(item, quantity);
    router.push("/carrinho");
  }

  return (
    <div className="mt-7">
      <div className="flex items-center gap-4">
        <div className="flex h-12 items-center rounded-lg border border-white/15">
          <button
            type="button"
            aria-label="Diminuir quantidade"
            onClick={() => setQuantity((value) => Math.max(1, value - 1))}
            disabled={quantity <= 1 || soldOut}
            className="flex size-11 items-center justify-center text-smoke transition-colors hover:text-bone disabled:opacity-30"
          >
            <Minus className="size-3.5" />
          </button>
          <span className="w-8 text-center text-sm font-semibold" aria-live="polite">
            {quantity}
          </span>
          <button
            type="button"
            aria-label="Aumentar quantidade"
            onClick={() => setQuantity((value) => Math.min(max, value + 1))}
            disabled={quantity >= max || soldOut}
            className="flex size-11 items-center justify-center text-smoke transition-colors hover:text-bone disabled:opacity-30"
          >
            <Plus className="size-3.5" />
          </button>
        </div>

        <div className="text-xs leading-relaxed">
          {soldOut ? (
            <span className="font-medium text-red-300">Produto esgotado</span>
          ) : product.stock <= lowStockThreshold ? (
            <span className="font-medium text-amber-200">
              Restam {product.stock} unidade{product.stock === 1 ? "" : "s"}
            </span>
          ) : (
            <span className="text-smoke">Em estoque — entrega digital</span>
          )}
          
        </div>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <button type="button" onClick={add} disabled={soldOut} className={cn("btn-ghost h-12")}>
          <ShoppingBag className="size-4" />
          Adicionar
        </button>
        <button type="button" onClick={buyNow} disabled={soldOut} className="btn-primary h-12">
          Comprar agora
        </button>
      </div>
    </div>
  );
}
