import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { AddToCartButton } from "@/components/cart/add-to-cart-button";
import { cn, formatBRL } from "@/lib/utils";
import type { ProductCardData } from "@/lib/catalog";

export function ProductCard({
  product,
  priority = false,
  className,
}: {
  product: ProductCardData;
  priority?: boolean;
  className?: string;
}) {
  const image = product.images[0];
  const discount =
    product.compareAtPriceCents && product.compareAtPriceCents > product.priceCents
      ? Math.round((1 - product.priceCents / product.compareAtPriceCents) * 100)
      : 0;

  return (
    <article className={cn("group relative", className)}>
      <Link href={`/produtos/${product.slug}`} className="block">
        <div className="relative aspect-[4/5] overflow-hidden rounded-lg bg-ink-raised">
          {image ? (
            <Image
              src={image.url}
              alt={image.alt || product.name}
              fill
              priority={priority}
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
            />
          ) : (
            <div className="flex size-full items-center justify-center bg-[radial-gradient(circle_at_50%_30%,#2a2a2a,#0d0d0d)]">
              <span className="font-display text-4xl italic text-white/20">S</span>
            </div>
          )}

          <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

          <div className="absolute top-3 left-3 flex flex-col gap-1.5">
            {product.stock <= 0 ? (
              <span className="rounded-full bg-ink/85 px-2.5 py-1 text-[9px] font-bold tracking-[0.14em] text-bone uppercase backdrop-blur">
                Esgotado
              </span>
            ) : product.stock <= product.lowStockThreshold ? (
              <span className="rounded-full bg-bone/90 px-2.5 py-1 text-[9px] font-bold tracking-[0.14em] text-ink uppercase backdrop-blur">
                Últimas unidades
              </span>
            ) : null}
            {discount > 0 ? (
              <span className="w-fit rounded-full bg-white px-2.5 py-1 text-[9px] font-bold tracking-[0.1em] text-ink uppercase">
                -{discount}%
              </span>
            ) : null}
          </div>

          <div className="absolute right-3 bottom-3 translate-y-1 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
            <AddToCartButton
              compact
              item={{
                productId: product.id,
                slug: product.slug,
                name: product.name,
                priceCents: product.priceCents,
                imageUrl: image?.url ?? null,
                stock: product.stock,
              }}
            />
          </div>
        </div>

        <div className="pt-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="eyebrow">{product.category?.name || "Souza Store"}</p>
              <h3 className="mt-2 truncate text-[15px] font-medium tracking-[-0.01em] text-bone transition-colors group-hover:text-white">
                {product.name}
              </h3>
            </div>
            <ArrowUpRight className="mt-4 size-4 shrink-0 text-smoke opacity-0 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
          </div>

          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-sm font-semibold text-bone">{formatBRL(product.priceCents)}</span>
            {discount > 0 && product.compareAtPriceCents ? (
              <span className="text-xs text-smoke line-through">
                {formatBRL(product.compareAtPriceCents)}
              </span>
            ) : null}
          </div>
          <p className="mt-1 text-[11px] text-smoke">
            ou 3× de {formatBRL(Math.ceil(product.priceCents / 3))} sem juros
          </p>
        </div>
      </Link>
    </article>
  );
}
