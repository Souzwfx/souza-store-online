import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  BadgeCheck,
  ChevronDown,
  Clock3,
  CreditCard,
  MessageCircle,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { ProductCard } from "@/components/product/product-card";
import { ProductGallery } from "@/components/product/product-gallery";
import { ProductPurchase } from "@/components/product/product-purchase";
import { getProductBySlug, getRelatedProducts } from "@/lib/catalog";
import { formatBRL } from "@/lib/utils";

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Produto não encontrado" };
  return {
    title: product.name,
    description: product.shortDescription || product.description.slice(0, 155),
    openGraph: {
      title: product.name,
      description: product.shortDescription || undefined,
      images: product.images[0] ? [{ url: product.images[0].url }] : undefined,
    },
  };
}

export default async function ProductPage({ params }: { params: Params }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const related = await getRelatedProducts(product.id, product.categoryId);
  const discount =
    product.compareAtPriceCents && product.compareAtPriceCents > product.priceCents
      ? Math.round((1 - product.priceCents / product.compareAtPriceCents) * 100)
      : 0;

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.shortDescription || product.description,
    sku: product.sku,
    image: product.images[0]?.url,
    offers: {
      "@type": "Offer",
      priceCurrency: "BRL",
      price: (product.priceCents / 100).toFixed(2),
      availability:
        product.stock > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
    },
  };

  return (
    <div className="shell py-8 md:py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />

      <nav className="flex items-center gap-2 text-[10px] font-medium tracking-[0.1em] text-smoke uppercase">
        <Link href="/produtos" className="flex items-center gap-1.5 transition-colors hover:text-bone">
          <ArrowLeft className="size-3" /> Catálogo
        </Link>
        <span>/</span>
        {product.category ? (
          <Link
            href={`/produtos?categoria=${product.category.slug}`}
            className="transition-colors hover:text-bone"
          >
            {product.category.name}
          </Link>
        ) : (
          <span>Produto</span>
        )}
      </nav>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1.08fr_0.92fr] lg:gap-16 xl:gap-24">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <ProductGallery images={product.images} name={product.name} />
        </div>

        <div className="lg:py-4">
          <div className="flex flex-wrap items-center gap-2">
            <p className="eyebrow">{product.category?.name || "Souza Store"}</p>
            {product.category?.name ? (
              <span className="rounded-full border border-white/15 px-2 py-1 text-[8px] font-bold tracking-[0.14em] text-smoke uppercase">
                {product.category.name}
              </span>
            ) : null}
            {product.isFeatured ? (
              <span className="rounded-full bg-bone px-2 py-1 text-[8px] font-bold tracking-[0.14em] text-ink uppercase">
                Seleção da casa
              </span>
            ) : null}
          </div>

          <h1 className="mt-4 text-4xl leading-[1.02] font-medium tracking-[-0.05em] text-balance md:text-6xl">
            {product.name}
          </h1>

          <p className="mt-4 max-w-lg text-sm leading-7 text-smoke">{product.shortDescription}</p>

          <div className="mt-7 flex flex-wrap items-baseline gap-3">
            <span className="text-3xl font-medium tracking-tight">{formatBRL(product.priceCents)}</span>
            {discount > 0 && product.compareAtPriceCents ? (
              <>
                <span className="text-sm text-smoke line-through">
                  {formatBRL(product.compareAtPriceCents)}
                </span>
                <span className="rounded bg-white px-2 py-0.5 text-[9px] font-bold text-ink">
                  -{discount}%
                </span>
              </>
            ) : null}
          </div>
          <p className="mt-1 text-xs text-smoke">
            ou 3× de {formatBRL(Math.ceil(product.priceCents / 3))} sem juros
          </p>

          <ProductPurchase
            product={{
              id: product.id,
              slug: product.slug,
              name: product.name,
              priceCents: product.priceCents,
              imageUrl: product.images[0]?.url ?? null,
              stock: product.stock,
              productType: product.productType,
            }}
            lowStockThreshold={product.lowStockThreshold}
          />

          <div className="mt-8 grid grid-cols-1 gap-px overflow-hidden rounded-lg border border-white/10 bg-white/10 sm:grid-cols-3">
            {[
              { icon: product.productType === "DIGITAL" ? BadgeCheck : Truck, label: product.productType === "DIGITAL" ? "Acesso digital" : "Envio rastreado" },
              { icon: ShieldCheck, label: "Pagamento seguro" },
              { icon: MessageCircle, label: "Suporte real" },
            ].map(({ icon: Icon, label }) => (
              <div key={label} className="flex items-center gap-2 bg-ink-soft px-3 py-3 text-[10px] font-medium text-smoke">
                <Icon className="size-4 shrink-0" strokeWidth={1.5} />
                {label}
              </div>
            ))}
          </div>

          <div className="mt-8 divide-y divide-white/10 border-y border-white/10">
            <details className="group py-5" open>
              <summary className="flex cursor-pointer list-none items-center justify-between text-xs font-semibold tracking-[0.05em]">
                Descrição
                <ChevronDown className="size-4 text-smoke transition-transform group-open:rotate-180" />
              </summary>
              <p className="mt-4 whitespace-pre-line text-sm leading-7 text-smoke">{product.description}</p>
            </details>

            <details className="group py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between text-xs font-semibold tracking-[0.05em]">
                Entrega e prazo
                <ChevronDown className="size-4 text-smoke transition-transform group-open:rotate-180" />
              </summary>
              <div className="mt-4 space-y-3 text-sm leading-6 text-smoke">
                {product.productType === "DIGITAL" ? (
                  <p>
                    O acesso é enviado após a confirmação do pagamento, pelo chat da
                    loja e para o e-mail cadastrado na compra. Você acompanha o envio
                    na área <Link href="/conta/pedidos" className="text-bone underline underline-offset-4">Meus pedidos</Link>.
                  </p>
                ) : null}
              </div>
            </details>

            <details className="group py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between text-xs font-semibold tracking-[0.05em]">
                Trocas e suporte
                <ChevronDown className="size-4 text-smoke transition-transform group-open:rotate-180" />
              </summary>
              <p className="mt-4 text-sm leading-6 text-smoke">
                Você tem até 7 dias para solicitar troca ou devolução, conforme o
                Código de Defesa do Consumidor. Para qualquer dúvida, fale pelo chat
                da loja ou pelo e-mail de atendimento.
              </p>
            </details>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-[10px] text-smoke">
            <span className="flex items-center gap-1.5"><Clock3 className="size-3.5" /> Estoque atualizado em tempo real</span>
            <span className="flex items-center gap-1.5"><CreditCard className="size-3.5" /> Pix ou cartão</span>
            <span className="text-smoke/60">SKU {product.sku}</span>
          </div>
        </div>
      </div>

      {related.length > 0 ? (
        <section className="mt-24 border-t border-white/10 pt-12 md:mt-32">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Continue explorando</p>
              <h2 className="mt-3 font-display text-4xl italic tracking-[-0.03em]">Você também pode gostar.</h2>
            </div>
            <Link href="/produtos" className="hidden text-[10px] font-semibold tracking-[0.12em] text-smoke uppercase transition-colors hover:text-bone sm:block">
              Ver tudo
            </Link>
          </div>
          <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-6 lg:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
