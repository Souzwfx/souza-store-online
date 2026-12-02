import Link from "next/link";
import { History, Search } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { StockRow } from "@/components/admin/stock-row";
import { formatDateTime } from "@/lib/utils";

export const metadata = { title: "Estoque" };

export default async function AdminStockPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const params = await searchParams;
  const q = params.q?.trim();

  const [products, movements, lowStockCount] = await Promise.all([
    prisma.product.findMany({
      where: {
        status: { not: "ARCHIVED" },
        ...(q
          ? { OR: [{ name: { contains: q } }, { sku: { contains: q } }] }
          : {}),
      },
      orderBy: [{ stock: "asc" }, { name: "asc" }],
      include: { category: { select: { name: true } } },
      take: 100,
    }),
    prisma.stockMovement.findMany({
      orderBy: { createdAt: "desc" },
      take: 20,
      include: {
        product: { select: { name: true } },
        actor: { select: { name: true } },
        order: { select: { number: true } },
      },
    }),
    prisma.product.findMany({
      where: { status: "ACTIVE", productType: "PHYSICAL" },
      select: { stock: true, lowStockThreshold: true },
    }),
  ]);

  const lowCount = lowStockCount.filter((product) => product.stock <= product.lowStockThreshold).length;

  return (
    <div>
      <p className="eyebrow">Operação</p>
      <h1 className="mt-3 text-4xl font-medium tracking-[-0.045em]">Estoque</h1>
      <p className="mt-2 text-sm text-smoke">
        Adicione ou remova unidades com registro automático de cada movimentação.
      </p>

      <div className="mt-6 flex flex-col gap-3 border-y border-white/10 py-4 sm:flex-row sm:items-center sm:justify-between">
        <form action="/admin/estoque" className="flex flex-1 items-center gap-2">
          <div className="relative max-w-sm flex-1">
            <Search className="absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-smoke" />
            <input name="q" defaultValue={q} placeholder="Buscar produto ou SKU..." className="field h-10 pl-9 text-xs" />
          </div>
          <button type="submit" className="btn-ghost h-10 px-4 py-0 text-[9px]">Buscar</button>
        </form>
        <p className="text-[10px] tracking-[0.06em] text-smoke uppercase">
          <span className={lowCount > 0 ? "text-amber-200" : "text-emerald-300"}>{lowCount}</span> item(ns) em alerta
        </p>
      </div>

      <div className="mt-5 divide-y divide-white/[0.06] rounded-xl border border-white/10 bg-ink-soft">
        {products.length === 0 ? (
          <p className="px-4 py-10 text-center text-xs text-smoke">Nenhum produto encontrado.</p>
        ) : (
          products.map((product) => (
            <StockRow
              key={product.id}
              product={{
                id: product.id,
                name: product.name,
                sku: product.sku,
                stock: product.stock,
                lowStockThreshold: product.lowStockThreshold,
                productType: product.productType,
                categoryName: product.category?.name || null,
              }}
            />
          ))
        )}
      </div>

      <p className="mt-3 text-[10px] text-smoke/60">
        Use valores positivos para entrada e negativos para saída. Ex.: 10 ou -3.
      </p>

      <section className="mt-8">
        <div className="flex items-center gap-2">
          <History className="size-4 text-smoke" />
          <h2 className="text-xs font-semibold tracking-[0.1em] uppercase">Últimas movimentações</h2>
        </div>
        <div className="mt-4 divide-y divide-white/[0.06] rounded-xl border border-white/10 bg-ink-soft">
          {movements.length === 0 ? (
            <p className="px-4 py-8 text-center text-xs text-smoke">Nenhuma movimentação ainda.</p>
          ) : (
            movements.map((movement) => (
              <div key={movement.id} className="flex items-center justify-between gap-4 px-4 py-3">
                <div className="min-w-0">
                  <p className="truncate text-[11px] text-bone-soft">{movement.product.name}</p>
                  <p className="mt-0.5 text-[9px] text-smoke">
                    {movement.reason === "SALE" ? "Venda" : movement.reason === "RESTOCK" ? "Entrada" : movement.reason === "CANCELLATION" ? "Cancelamento" : movement.reason === "RETURN" ? "Devolução" : "Ajuste"}
                    {movement.order ? ` · ${movement.order.number}` : ""} · {movement.actor?.name || "Sistema"} · {formatDateTime(movement.createdAt)}
                  </p>
                </div>
                <span className={movement.delta > 0 ? "shrink-0 text-xs font-semibold text-emerald-300" : "shrink-0 text-xs font-semibold text-red-300"}>
                  {movement.delta > 0 ? "+" : ""}{movement.delta}
                </span>
              </div>
            ))
          )}
        </div>
        <Link href="/admin/produtos" className="mt-4 inline-block text-[10px] font-semibold tracking-[0.08em] text-smoke uppercase hover:text-bone">
          Gerenciar produtos
        </Link>
      </section>
    </div>
  );
}
