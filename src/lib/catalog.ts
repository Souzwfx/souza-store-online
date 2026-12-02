import "server-only";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export const productCardSelect = {
  id: true,
  name: true,
  slug: true,
  sku: true,
  shortDescription: true,
  priceCents: true,
  compareAtPriceCents: true,
  stock: true,
  lowStockThreshold: true,
  isFeatured: true,
  images: {
    select: { id: true, url: true, alt: true },
    orderBy: { sortOrder: "asc" },
    take: 1,
  },
  category: { select: { name: true, slug: true } },
} satisfies Prisma.ProductSelect;

export type ProductCardData = Prisma.ProductGetPayload<{
  select: typeof productCardSelect;
}>;

export async function getCategories() {
  "use cache";
  return prisma.category.findMany({
    where: { isActive: true },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      imageUrl: true,
      _count: { select: { products: { where: { status: "ACTIVE" } } } },
    },
  });
}

export async function getFeaturedProducts(limit = 4) {
  "use cache";
  return prisma.product.findMany({
    where: { status: "ACTIVE", isFeatured: true },
    select: productCardSelect,
    orderBy: { createdAt: "asc" },
    take: limit,
  });
}

export async function getCatalog(params: {
  query?: string;
  category?: string;
  sort?: string;
  minPrice?: number;
  maxPrice?: number;
}) {
  const where: Prisma.ProductWhereInput = {
    status: "ACTIVE",
    ...(params.category
      ? { category: { slug: params.category, isActive: true } }
      : {}),
    ...(params.query
      ? {
          OR: [
            { name: { contains: params.query } },
            { shortDescription: { contains: params.query } },
            { description: { contains: params.query } },
            { sku: { contains: params.query } },
          ],
        }
      : {}),
    ...(params.minPrice !== undefined || params.maxPrice !== undefined
      ? {
          priceCents: {
            ...(params.minPrice !== undefined ? { gte: params.minPrice } : {}),
            ...(params.maxPrice !== undefined ? { lte: params.maxPrice } : {}),
          },
        }
      : {}),
  };

  const orderBy: Prisma.ProductOrderByWithRelationInput[] =
    params.sort === "price-asc"
      ? [{ priceCents: "asc" }]
      : params.sort === "price-desc"
        ? [{ priceCents: "desc" }]
        : params.sort === "name"
          ? [{ name: "asc" }]
          : params.sort === "stock"
            ? [{ stock: "desc" }]
            : [{ isFeatured: "desc" }, { createdAt: "desc" }];

  return prisma.product.findMany({ where, select: productCardSelect, orderBy });
}

export async function getProductBySlug(slug: string) {
  "use cache";
  return prisma.product.findFirst({
    where: { slug, status: "ACTIVE" },
    select: {
      ...productCardSelect,
      description: true,
      categoryId: true,
      images: {
        select: { id: true, url: true, alt: true },
        orderBy: { sortOrder: "asc" },
      },
    },
  });
}

export async function getRelatedProducts(productId: string, categoryId: string | null, limit = 4) {
  "use cache";
  return prisma.product.findMany({
    where: {
      id: { not: productId },
      status: "ACTIVE",
      ...(categoryId ? { categoryId } : {}),
    },
    select: productCardSelect,
    take: limit,
    orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
  });
}
