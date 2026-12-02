import Image from "next/image";
import Link from "next/link";
import { Eye, EyeOff, Pencil } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { CategoryForm } from "@/components/admin/category-form";
import { toggleCategoryAction } from "@/app/actions/admin";
import { cn } from "@/lib/utils";

export const metadata = { title: "Categorias" };

export default async function AdminCategoriesPage({
  searchParams,
}: {
  searchParams: Promise<{ editar?: string }>;
}) {
  const params = await searchParams;
  const [categories, editing] = await Promise.all([
    prisma.category.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      include: { _count: { select: { products: true } } },
    }),
    params.editar
      ? prisma.category.findUnique({ where: { id: params.editar } })
      : Promise.resolve(null),
  ]);

  return (
    <div>
      <p className="eyebrow">Organização</p>
      <h1 className="mt-3 text-4xl font-medium tracking-[-0.045em]">Categorias</h1>
      <p className="mt-2 text-sm text-smoke">
        Agrupe os produtos e facilite a navegação pelo catálogo.
      </p>

      <div className="mt-7 grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
        <CategoryForm
          key={editing?.id || "new"}
          category={
            editing
              ? {
                  id: editing.id,
                  name: editing.name,
                  description: editing.description || "",
                  imageUrl: editing.imageUrl || "",
                  isActive: editing.isActive,
                }
              : undefined
          }
        />

        <div className="rounded-xl border border-white/10 bg-ink-soft">
          <div className="border-b border-white/10 px-5 py-4">
            <h2 className="text-xs font-semibold tracking-[0.1em] uppercase">
              {categories.length} categoria(s)
            </h2>
          </div>
          <div className="divide-y divide-white/[0.07]">
            {categories.length === 0 ? (
              <p className="px-5 py-10 text-center text-xs text-smoke">Nenhuma categoria cadastrada.</p>
            ) : (
              categories.map((category) => (
                <div key={category.id} className="flex items-center gap-3 px-5 py-3.5">
                  <div className="relative size-10 shrink-0 overflow-hidden rounded-md border border-white/10 bg-ink-raised">
                    {category.imageUrl ? (
                      <Image src={category.imageUrl} alt={category.name} fill sizes="40px" className="object-cover" />
                    ) : null}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-xs font-medium">{category.name}</p>
                      {!category.isActive ? (
                        <span className="rounded-full border border-white/15 px-1.5 py-0.5 text-[8px] font-bold tracking-[0.08em] text-smoke uppercase">
                          Oculta
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-0.5 text-[9px] text-smoke">
                      /{category.slug} · {category._count.products} produto(s)
                    </p>
                  </div>
                  <Link
                    href={`/admin/categorias?editar=${category.id}`}
                    aria-label={`Editar ${category.name}`}
                    className="flex size-8 items-center justify-center rounded-md border border-white/10 text-smoke transition-colors hover:border-white/30 hover:text-bone"
                  >
                    <Pencil className="size-3.5" />
                  </Link>
                  <form action={toggleCategoryAction}>
                    <input type="hidden" name="id" value={category.id} />
                    <button
                      type="submit"
                      aria-label={category.isActive ? `Ocultar ${category.name}` : `Exibir ${category.name}`}
                      className={cn(
                        "flex size-8 items-center justify-center rounded-md border border-white/10 transition-colors hover:border-white/30",
                        category.isActive ? "text-smoke hover:text-bone" : "text-amber-200",
                      )}
                    >
                      {category.isActive ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
                    </button>
                  </form>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {editing ? (
        <Link href="/admin/categorias" className="mt-4 inline-block text-[10px] text-smoke underline underline-offset-4 hover:text-bone">
          Cancelar edição
        </Link>
      ) : null}
    </div>
  );
}
