import Link from "next/link";
import { SlidersHorizontal, X } from "lucide-react";
import { ProductCard } from "@/components/product/product-card";
import { getCatalog, getCategories } from "@/lib/catalog";
import { cn } from "@/lib/utils";

type SearchParams = Promise<{
  q?: string;
  categoria?: string;
  ordenar?: string;
  min?: string;
  max?: string;
}>;

function buildQuery(
  current: Record<string, string | undefined>,
  updates: Record<string, string | undefined>,
) {
  const params = new URLSearchParams();
  const merged = { ...current, ...updates };
  for (const [key, value] of Object.entries(merged)) {
    if (value) params.set(key, value);
  }
  const query = params.toString();
  return query ? `/produtos?${query}` : "/produtos";
}

export const metadata = {
  title: "Catálogo",
  description: "Explore a seleção completa da Souza Store Online.",
};

export default async function ProductsPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const current = {
    q: params.q?.trim() || undefined,
    categoria: params.categoria || undefined,
    ordenar: params.ordenar || undefined,
    min: params.min || undefined,
    max: params.max || undefined,
  };

  const [categories, products] = await Promise.all([
    getCategories(),
    getCatalog({
      query: current.q,
      category: current.categoria,
      sort: current.ordenar,
      minPrice: current.min ? Math.round(Number(current.min) * 100) : undefined,
      maxPrice: current.max ? Math.round(Number(current.max) * 100) : undefined,
    }),
  ]);

  const activeCategory = categories.find((category) => category.slug === current.categoria);
  const hasFilters = Boolean(current.q || current.categoria || current.min || current.max || current.ordenar);

  return (
    <div className="shell py-12 md:py-16">
      <div className="flex flex-col gap-6 border-b border-white/10 pb-10 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="eyebrow">Catálogo</p>
          <h1 className="mt-4 text-5xl font-medium tracking-[-0.055em] md:text-7xl">
            {activeCategory ? (
              <span className="font-display italic">{activeCategory.name}</span>
            ) : (
              "Tudo que importa."
            )}
          </h1>
          <p className="mt-4 max-w-lg text-sm leading-relaxed text-smoke">
            {activeCategory?.description ||
              "Uma coleção enxuta, revisada com critério. Filtre pelo que procura ou explore no seu tempo."}
          </p>
        </div>
        <p className="text-[10px] font-semibold tracking-[0.14em] text-smoke uppercase">
          {products.length} produto{products.length === 1 ? "" : "s"}
        </p>
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-[230px_1fr] lg:gap-12">
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="flex items-center justify-between border-b border-white/10 pb-4 lg:border-0 lg:pb-0">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="size-4 text-smoke" />
              <h2 className="text-[10px] font-bold tracking-[0.16em] uppercase">Filtros</h2>
            </div>
            {hasFilters ? (
              <Link
                href="/produtos"
                className="flex items-center gap-1 text-[10px] font-medium text-smoke transition-colors hover:text-bone"
              >
                <X className="size-3" /> Limpar
              </Link>
            ) : null}
          </div>

          <div className="mt-5 flex gap-2 overflow-x-auto pb-2 lg:flex-col lg:gap-0 lg:overflow-visible lg:pb-0">
            <Link
              href={buildQuery(current, { categoria: undefined })}
              className={cn(
                "shrink-0 border-b border-white/10 py-2.5 text-xs transition-colors lg:border-b",
                !current.categoria ? "text-bone" : "text-smoke hover:text-bone",
              )}
            >
              Todas as categorias
            </Link>
            {categories.map((category) => (
              <Link
                key={category.id}
                href={buildQuery(current, { categoria: category.slug })}
                className={cn(
                  "shrink-0 border-b border-white/10 py-2.5 text-xs transition-colors lg:border-b",
                  current.categoria === category.slug ? "text-bone" : "text-smoke hover:text-bone",
                )}
              >
                {category.name}
                <span className="ml-1.5 text-[10px] text-smoke/60">{category._count.products}</span>
              </Link>
            ))}
          </div>

          <form action="/produtos" className="mt-8 hidden lg:block">
            {current.q ? <input type="hidden" name="q" value={current.q} /> : null}
            {current.categoria ? <input type="hidden" name="categoria" value={current.categoria} /> : null}
            {current.ordenar ? <input type="hidden" name="ordenar" value={current.ordenar} /> : null}
            <p className="text-[10px] font-semibold tracking-[0.14em] text-smoke uppercase">Faixa de preço</p>
            <div className="mt-3 flex items-center gap-2">
              <input
                name="min"
                inputMode="decimal"
                defaultValue={current.min}
                placeholder="Mín."
                aria-label="Preço mínimo"
                className="field h-10 min-w-0 px-3 text-xs"
              />
              <span className="text-smoke">—</span>
              <input
                name="max"
                inputMode="decimal"
                defaultValue={current.max}
                placeholder="Máx."
                aria-label="Preço máximo"
                className="field h-10 min-w-0 px-3 text-xs"
              />
            </div>
            <button type="submit" className="btn-ghost mt-3 h-10 w-full py-0 text-[9px]">
              Aplicar faixa
            </button>
          </form>
        </aside>

        <div>
          <div className="flex flex-col gap-4 border-b border-white/10 pb-4 sm:flex-row sm:items-center sm:justify-between">
            <form action="/produtos" className="flex flex-1 items-center gap-2">
              {current.categoria ? <input type="hidden" name="categoria" value={current.categoria} /> : null}
              {current.min ? <input type="hidden" name="min" value={current.min} /> : null}
              {current.max ? <input type="hidden" name="max" value={current.max} /> : null}
              <input
                name="q"
                defaultValue={current.q}
                placeholder="Buscar no catálogo..."
                aria-label="Buscar no catálogo"
                className="field h-10 max-w-sm text-xs"
              />
              <button type="submit" className="btn-ghost h-10 shrink-0 px-4 py-0 text-[9px]">
                Buscar
              </button>
            </form>

            <form action="/produtos" className="flex items-center gap-2">
              {current.q ? <input type="hidden" name="q" value={current.q} /> : null}
              {current.categoria ? <input type="hidden" name="categoria" value={current.categoria} /> : null}
              {current.min ? <input type="hidden" name="min" value={current.min} /> : null}
              {current.max ? <input type="hidden" name="max" value={current.max} /> : null}
              <label htmlFor="ordenar" className="shrink-0 text-[10px] font-semibold tracking-[0.1em] text-smoke uppercase">
                Ordenar
              </label>
              <select
                id="ordenar"
                name="ordenar"
                defaultValue={current.ordenar || ""}
                className="field h-10 w-auto min-w-36 py-0 text-xs"
              >
                <option value="">Destaques</option>
                <option value="price-asc">Menor preço</option>
                <option value="price-desc">Maior preço</option>
                <option value="name">Nome A–Z</option>
                <option value="stock">Disponibilidade</option>
              </select>
              <button type="submit" className="btn-ghost h-10 px-3 py-0 text-[9px]">
                Ok
              </button>
            </form>
          </div>

          {current.q ? (
            <p className="mt-5 text-xs text-smoke">
              Resultados para <span className="text-bone">“{current.q}”</span>
            </p>
          ) : null}

          {products.length > 0 ? (
            <div className="mt-7 grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-6 xl:grid-cols-3">
              {products.map((product, index) => (
                <ProductCard key={product.id} product={product} priority={index < 3} />
              ))}
            </div>
          ) : (
            <div className="mt-10 flex min-h-80 flex-col items-center justify-center rounded-lg border border-dashed border-white/15 text-center">
              <p className="font-display text-4xl italic text-bone">Nada por aqui.</p>
              <p className="mt-3 max-w-xs text-sm leading-relaxed text-smoke">
                Não encontramos produtos com esses filtros. Tente outro termo ou
                veja o catálogo completo.
              </p>
              <Link href="/produtos" className="btn-ghost mt-6">
                Ver tudo
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
