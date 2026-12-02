import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { ProductForm } from "@/components/admin/product-form";

export const metadata = { title: "Novo produto" };

export default async function NewProductPage() {
  const categories = await prisma.category.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    select: { id: true, name: true },
  });

  return (
    <div>
      <Link href="/admin/produtos" className="flex w-fit items-center gap-1.5 text-[10px] font-semibold tracking-[0.08em] text-smoke uppercase transition-colors hover:text-bone">
        <ArrowLeft className="size-3.5" /> Produtos
      </Link>
      <h1 className="mt-4 text-3xl font-medium tracking-[-0.04em] md:text-4xl">Novo produto</h1>
      <p className="mt-2 text-sm text-smoke">
        Preencha os dados e publique no catálogo. Você pode salvar como rascunho primeiro.
      </p>
      <ProductForm categories={categories} />
    </div>
  );
}
