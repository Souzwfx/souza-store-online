"use client";

import { useState } from "react";
import { Check, Plus, ShoppingBag } from "lucide-react";
import { useCart, type CartItem } from "@/components/cart/cart-provider";
import { cn } from "@/lib/utils";

type Item = Omit<CartItem, "quantity">;

export function AddToCartButton({
  item,
  quantity = 1,
  className,
  label = "Adicionar ao carrinho",
  compact = false,
}: {
  item: Item;
  quantity?: number;
  className?: string;
  label?: string;
  compact?: boolean;
}) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);

  function handleAdd() {
    if (item.stock <= 0) return;
    addItem(item, quantity);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1600);
  }

  if (compact) {
    return (
      <button
        type="button"
        onClick={(event) => {
          event.preventDefault();
          event.stopPropagation();
          handleAdd();
        }}
        disabled={item.stock <= 0}
        aria-label={`Adicionar ${item.name} ao carrinho`}
        className={cn(
          "flex size-9 items-center justify-center rounded-full border border-white/15 bg-ink/80 text-bone backdrop-blur transition-all hover:border-white/40 hover:bg-bone hover:text-ink disabled:cursor-not-allowed disabled:opacity-40",
          className,
        )}
      >
        {added ? <Check className="size-4" /> : <Plus className="size-4" />}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleAdd}
      disabled={item.stock <= 0}
      className={cn("btn-primary w-full", className)}
    >
      {item.stock <= 0 ? (
        "Produto esgotado"
      ) : added ? (
        <>
          <Check className="size-4" /> Adicionado
        </>
      ) : (
        <>
          <ShoppingBag className="size-4" /> {label}
        </>
      )}
    </button>
  );
}
