import Link from "next/link";
import { ArrowUpRight, LogOut } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { logoutAction } from "@/app/actions/auth";
import { AdminNav } from "@/components/admin/admin-nav";
import { initials } from "@/lib/utils";

export const metadata = { title: { default: "Painel", template: "%s · Painel Souza" } };

export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  const admin = await requireAdmin();

  const [pendingOrders, lowStockProducts, unreadChats] = await Promise.all([
    prisma.order.count({ where: { status: "PENDING" } }),
    prisma.product.findMany({
      where: { status: "ACTIVE" },
      select: { stock: true, lowStockThreshold: true },
    }),
    prisma.conversation.aggregate({
      where: { status: "OPEN" },
      _sum: { adminUnreadCount: true },
    }),
  ]);

  const lowStock = lowStockProducts.filter(
    (product) => product.stock <= product.lowStockThreshold,
  ).length;

  return (
    <div className="min-h-screen bg-ink">
      <div className="mx-auto flex max-w-[1560px] flex-col lg:flex-row">
        <aside className="border-b border-white/10 px-4 py-4 lg:sticky lg:top-0 lg:h-screen lg:w-[248px] lg:shrink-0 lg:border-r lg:border-b-0 lg:px-5 lg:py-6">
          <div className="flex items-center justify-between lg:block">
            <Link href="/admin" className="flex items-baseline gap-2">
              <span className="font-display text-3xl italic">Souza</span>
              <span className="text-[8px] font-semibold tracking-[0.3em] text-smoke uppercase">Painel</span>
            </Link>
          </div>

          <div className="mt-5 hidden items-center gap-3 rounded-lg border border-white/10 bg-white/[0.02] p-3 lg:flex">
            <span className="flex size-8 items-center justify-center rounded-full bg-bone text-[10px] font-bold text-ink">
              {initials(admin.name)}
            </span>
            <div className="min-w-0">
              <p className="truncate text-[11px] font-semibold">{admin.name}</p>
              <p className="truncate text-[9px] text-smoke">Administrador</p>
            </div>
          </div>

          <div className="mt-4">
            <AdminNav
              badges={{
                pendingOrders,
                lowStock,
                unreadChats: unreadChats._sum.adminUnreadCount || 0,
              }}
            />
          </div>

          <div className="mt-5 hidden space-y-1 border-t border-white/10 pt-4 lg:block">
            <Link
              href="/"
              className="flex items-center gap-2 rounded-md px-3 py-2 text-[11px] text-smoke transition-colors hover:bg-white/[0.04] hover:text-bone"
            >
              <ArrowUpRight className="size-3.5" /> Ver a loja
            </Link>
            <form action={logoutAction}>
              <button
                type="submit"
                className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-[11px] text-smoke transition-colors hover:bg-white/[0.04] hover:text-red-300"
              >
                <LogOut className="size-3.5" /> Sair
              </button>
            </form>
          </div>
        </aside>

        <main className="min-w-0 flex-1 px-4 py-6 md:px-8 md:py-8">{children}</main>
      </div>
    </div>
  );
}
