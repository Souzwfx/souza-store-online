import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, History } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { ProductForm } from "@/components/admin/product-form";
import { formatDateTime } from "@/lib/utils";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const [product, categories, movements] = await Promise.all([
    prisma.product.findUnique({
      where: { id },
      include: { images: { orderBy: { sortOrder: "asc" } } },
    }),
    prisma.category.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      select: { id: true, name: true },
    }),
    prisma.stockMovement.findMany({
      where: { productId: id },
      orderBy: { createdAt: "desc" },
      take: 8,
      include: { actor: { select: { name: true } }, order: { select: { number: true } } },
    }),
  ]);

  if (!product) notFound();

  return (
    <div>
      <Link href="/admin/produtos" className="flex w-fit items-center gap-1.5 text-[10px] font-semibold tracking-[0.08em] text-smoke uppercase transition-colors hover:text-bone">
        <ArrowLeft className="size-3.5" /> Produtos
      </Link>
      <h1 className="mt-4 text-3xl font-medium tracking-[-0.04em] md:text-4xl">{product.name}</h1>
      <p className="mt-2 text-sm text-smoke">
        SKU {product.sku} · Atualizado em {formatDateTime(product.updatedAt)}
      </p>

      <ProductForm
        product={{
          id: product.id,
          name: product.name,
          slug: product.slug,
          sku: product.sku,
          shortDescription: product.shortDescription || "",
          description: product.description,
          price: (product.priceCents / 100).toFixed(2).replace(".", ","),
          compareAtPrice: product.compareAtPriceCents
            ? (product.compareAtPriceCents / 100).toFixed(2).replace(".", ",")
            : "",
          stock: product.stock,
          lowStockThreshold: product.lowStockThreshold,
          productType: product.productType,
          status: product.status,
          categoryId: product.categoryId || "",
          imageUrls: product.images.map((image) => image.url).join("\n"),
          deliveryInstructions: product.deliveryInstructions || "",
          isFeatured: product.isFeatured,
        }}
        categories={categories}
      />

      <section className="mt-8 rounded-xl border border-white/10 bg-ink-soft p-5">
        <div className="flex items-center gap-2">
          <History className="size-4 text-smoke" />
          <h2 className="text-xs font-semibold tracking-[0.1em] uppercase">Histórico de estoque</h2>
        </div>
        {movements.length === 0 ? (
          <p className="mt-4 text-xs text-smoke">Nenhuma movimentação registrada.</p>
        ) : (
          <div className="mt-4 divide-y divide-white/[0.07]">
            {movements.map((movement) => (
              <div key={movement.id} className="flex items-center justify-between gap-4 py-2.5">
                <div>
                  <p className="text-[11px] text-bone-soft">
                    {movement.reason === "SALE" ? "Venda" : movement.reason === "RESTOCK" ? "Entrada" : movement.reason === "CANCELLATION" ? "Cancelamento" : "Ajuste"}
                    {movement.order ? ` · ${movement.order.number}` : ""}
                  </p>
                  <p className="mt-0.5 text-[9px] text-smoke">
                    {movement.actor?.name || "Sistema"} · {formatDateTime(movement.createdAt)}
                    {movement.note ? ` · ${movement.note}` : ""}
                  </p>
                </div>
                <span className={movement.delta > 0 ? "text-xs font-semibold text-emerald-300" : "text-xs font-semibold text-red-300"}>
                  {movement.delta > 0 ? "+" : ""}{movement.delta}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
