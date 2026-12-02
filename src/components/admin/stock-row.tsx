"use client";

import { useActionState } from "react";
import { Loader2, Minus, Plus } from "lucide-react";
import { adjustStockAction, type AdminActionState } from "@/app/actions/admin";
import { cn } from "@/lib/utils";

export function StockRow({
  product,
}: {
  product: {
    id: string;
    name: string;
    sku: string;
    stock: number;
    lowStockThreshold: number;
    productType: string;
    categoryName: string | null;
  };
}) {
  const [state, action, pending] = useActionState<AdminActionState, FormData>(
    adjustStockAction,
    undefined,
  );

  return (
    <div className="px-4 py-3.5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <p className="truncate text-xs font-medium">{product.name}</p>
            <span
              className={cn(
                "rounded-full px-2 py-0.5 text-[9px] font-semibold",
                product.stock <= 0
                  ? "bg-red-400/10 text-red-300"
                  : product.stock <= product.lowStockThreshold
                    ? "bg-amber-300/10 text-amber-200"
                    : "bg-emerald-300/10 text-emerald-200",
              )}
            >
              {product.stock} un.
            </span>
          </div>
          <p className="mt-0.5 text-[9px] text-smoke">
            {product.sku} · {product.categoryName || "Sem categoria"} ·{" "}
            {product.productType === "DIGITAL" ? "Digital" : "Físico"}
          </p>
        </div>

        <form action={action} className="flex shrink-0 items-center gap-2">
          <input type="hidden" name="productId" value={product.id} />
          <input
            name="delta"
            type="number"
            required
            placeholder="±0"
            aria-label={`Ajuste de estoque de ${product.name}`}
            className="field h-9 w-20 px-2 text-center text-xs"
          />
          <input
            name="note"
            placeholder="Motivo (opcional)"
            maxLength={200}
            aria-label="Motivo do ajuste"
            className="field h-9 w-32 px-2 text-[11px] sm:w-40"
          />
          <button
            type="submit"
            disabled={pending}
            className="flex h-9 items-center gap-1.5 rounded-md border border-white/15 px-3 text-[9px] font-semibold tracking-[0.06em] uppercase transition-colors hover:border-white/35 disabled:opacity-50"
          >
            {pending ? <Loader2 className="size-3 animate-spin" /> : <><Plus className="size-3" /><Minus className="size-3" /> Aplicar</>}
          </button>
        </form>
      </div>

      {state?.error ? <p className="mt-1.5 text-[10px] text-red-300">{state.error}</p> : null}
      {state?.success ? <p className="mt-1.5 text-[10px] text-emerald-300">{state.success}</p> : null}
    </div>
  );
}
