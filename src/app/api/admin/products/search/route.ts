import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";
import { jsonError, jsonOk } from "@/lib/api";

export async function GET(request: Request) {
  const admin = await requireAdminApi();
  if (!admin) return jsonError("Acesso negado.", 403);

  const query = new URL(request.url).searchParams.get("q")?.trim() || "";

  const products = await prisma.product.findMany({
    where: {
      status: "ACTIVE",
      ...(query
        ? {
            OR: [
              { name: { contains: query } },
              { sku: { contains: query } },
            ],
          }
        : {}),
    },
    orderBy: [{ isFeatured: "desc" }, { name: "asc" }],
    take: 12,
    select: {
      id: true,
      name: true,
      slug: true,
      priceCents: true,
      stock: true,
      shortDescription: true,
      images: {
        select: { url: true },
        orderBy: { sortOrder: "asc" },
        take: 1,
      },
    },
  });

  return jsonOk({
    products: products.map((product) => ({
      id: product.id,
      name: product.name,
      slug: product.slug,
      priceCents: product.priceCents,
      stock: product.stock,
      shortDescription: product.shortDescription,
      imageUrl: product.images[0]?.url ?? null,
    })),
  });
}
