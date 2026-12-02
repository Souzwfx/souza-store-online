import Image from "next/image";
import Link from "next/link";
import { Eye, EyeOff, Pencil, Plus, Search } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { toggleProductStatusAction } from "@/app/actions/admin";
import { formatBRL } from "@/lib/utils";
import { cn } from "@/lib/utils";

export const metadata = { title: "Produtos" };

const STATUS_OPTIONS = [
  { value: "", label: "Todos" },
  { value: "ACTIVE", label: "Ativos" },
  { value: "DRAFT", label: "Rascunhos" },
  { value: "ARCHIVED", label: "Arquivados" },
];

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; ok?: string }>;
}) {
  const params = await searchParams;
  const q = params.q?.trim();
  const status = params.status || "";

  const products = await prisma.product.findMany({
    where: {
      ...(q
        ? {
            OR: [
              { name: { contains: q } },
              { sku: { contains: q } },
              { category: { name: { contains: q } } },
            ],
          }
        : {}),
      ...(status ? { status } : {}),
    },
    orderBy: { updatedAt: "desc" },
    include: {
      category: { select: { name: true } },
      images: { select: { url: true, alt: true }, orderBy: { sortOrder: "asc" }, take: 1 },
      _count: { select: { orderItems: true } },
    },
  });

  const counts = await prisma.product.groupBy({ by: ["status"], _count: true });

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Catálogo</p>
          <h1 className="mt-3 text-4xl font-medium tracking-[-0.045em]">Produtos</h1>
          <p className="mt-2 text-sm text-smoke">
            Cadastre, edite, ative e acompanhe o estoque de cada item.
          </p>
        </div>
        <Link href="/admin/produtos/novo" className="btn-primary h-10 w-fit px-4 py-0 text-[10px]">
          <Plus className="size-4" /> Novo produto
        </Link>
      </div>

      {params.ok ? (
        <p className="mt-6 rounded-lg border border-emerald-300/20 bg-emerald-300/[0.05] px-4 py-2.5 text-xs text-emerald-200">
          Produto {params.ok === "criado" ? "criado" : "atualizado"} com sucesso.
        </p>
      ) : null}

      <div className="mt-6 flex flex-col gap-3 border-y border-white/10 py-4 lg:flex-row lg:items-center lg:justify-between">
        <form action="/admin/produtos" className="flex flex-1 items-center gap-2">
          <div className="relative max-w-sm flex-1">
            <Search className="absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-smoke" />
            <input
              name="q"
              defaultValue={q}
              placeholder="Buscar por nome, SKU ou categoria..."
              className="field h-10 pl-9 text-xs"
            />
          </div>
          {status ? <input type="hidden" name="status" value={status} /> : null}
          <button type="submit" className="btn-ghost h-10 px-4 py-0 text-[9px]">Buscar</button>
        </form>

        <div className="flex flex-wrap gap-1.5">
          {STATUS_OPTIONS.map((option) => (
            <Link
              key={option.value}
              href={`/admin/produtos${option.value ? `?status=${option.value}` : ""}`}
              className={cn(
                "rounded-full border px-3 py-1.5 text-[9px] font-semibold tracking-[0.08em] uppercase transition-colors",
                status === option.value
                  ? "border-bone bg-bone text-ink"
                  : "border-white/12 text-smoke hover:border-white/30 hover:text-bone",
              )}
            >
              {option.label}
              {option.value ? (
                <span className="ml-1.5 opacity-60">
                  {counts.find((item) => item.status === option.value)?._count || 0}
                </span>
              ) : null}
            </Link>
          ))}
        </div>
      </div>

      <div className="mt-5 overflow-x-auto rounded-xl border border-white/10">
        <table className="w-full min-w-[820px] border-collapse text-left">
          <thead>
            <tr className="border-b border-white/10 bg-white/[0.02] text-[9px] tracking-[0.12em] text-smoke uppercase">
              <th className="px-4 py-3 font-semibold">Produto</th>
              <th className="px-4 py-3 font-semibold">Categoria</th>
              <th className="px-4 py-3 font-semibold">Preço</th>
              <th className="px-4 py-3 font-semibold">Estoque</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 text-right font-semibold">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.06]">
            {products.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-12 text-center text-xs text-smoke">
                  Nenhum produto encontrado.
                </td>
              </tr>
            ) : (
              products.map((product) => (
                <tr key={product.id} className="transition-colors hover:bg-white/[0.02]">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="relative size-11 shrink-0 overflow-hidden rounded-md border border-white/10 bg-ink-raised">
                        {product.images[0] ? (
                          <Image
                            src={product.images[0].url}
                            alt={product.images[0].alt || product.name}
                            fill
                            sizes="44px"
                            className="object-cover"
                          />
                        ) : null}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-xs font-medium">{product.name}</p>
                        <p className="mt-0.5 text-[9px] text-smoke">
                          {product.sku} · {product.productType === "DIGITAL" ? "Digital" : "Físico"}
                          {product.isFeatured ? " · Destaque" : ""}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-[11px] text-smoke">{product.category?.name || "—"}</td>
                  <td className="px-4 py-3">
                    <p className="text-[11px] font-medium">{formatBRL(product.priceCents)}</p>
                    {product.compareAtPriceCents ? (
                      <p className="text-[9px] text-smoke line-through">{formatBRL(product.compareAtPriceCents)}</p>
                    ) : null}
                  </td>
                  <td className="px-4 py-3">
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
                  </td>
                  <td className="px-4 py-3">
                    <span className="rounded-full border border-white/12 px-2 py-0.5 text-[8px] font-bold tracking-[0.1em] uppercase">
                      {product.status === "ACTIVE" ? "Ativo" : product.status === "DRAFT" ? "Rascunho" : "Arquivado"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1.5">
                      <Link
                        href={`/admin/produtos/${product.id}`}
                        className="flex size-8 items-center justify-center rounded-md border border-white/10 text-smoke transition-colors hover:border-white/30 hover:text-bone"
                        aria-label={`Editar ${product.name}`}
                      >
                        <Pencil className="size-3.5" />
                      </Link>
                      <form action={toggleProductStatusAction}>
                        <input type="hidden" name="id" value={product.id} />
                        <button
                          type="submit"
                          className="flex size-8 items-center justify-center rounded-md border border-white/10 text-smoke transition-colors hover:border-white/30 hover:text-bone"
                          aria-label={product.status === "ACTIVE" ? `Desativar ${product.name}` : `Ativar ${product.name}`}
                          title={product.status === "ACTIVE" ? "Desativar" : "Ativar"}
                        >
                          {product.status === "ACTIVE" ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
                        </button>
                      </form>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <p className="mt-4 text-[10px] text-smoke/60">
        {products.length} produto(s). Produtos desativados não aparecem no catálogo público.
      </p>
    </div>
  );
}
