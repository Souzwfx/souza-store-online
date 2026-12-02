import Link from "next/link";
import { LayoutDashboard, LogOut, MessageCircle, Package, Settings2, UserRound } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { logoutAction } from "@/app/actions/auth";
import { initials } from "@/lib/utils";

export default async function AccountLayout({ children }: LayoutProps<"/conta">) {
  const user = await requireUser("/conta");
  const unread = await prisma.notification.count({
    where: { userId: user.id, readAt: null },
  });

  const nav = [
    { href: "/conta", label: "Visão geral", icon: LayoutDashboard },
    { href: "/conta/pedidos", label: "Meus pedidos", icon: Package },
    { href: "/conta/conversas", label: "Minhas conversas", icon: MessageCircle },
    { href: "/conta/dados", label: "Dados da conta", icon: Settings2 },
  ];

  return (
    <div className="shell py-10 md:py-14">
      <div className="grid gap-8 lg:grid-cols-[250px_1fr] lg:gap-14">
        <aside>
          <div className="flex items-center gap-3 border-b border-white/10 pb-5">
            <span className="flex size-11 items-center justify-center rounded-full bg-bone text-sm font-bold text-ink">
              {initials(user.name)}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{user.name}</p>
              <p className="truncate text-[10px] text-smoke">{user.email}</p>
            </div>
          </div>

          <nav className="mt-3 flex gap-1 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0">
            {nav.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                className="flex shrink-0 items-center gap-2.5 rounded-md px-3 py-2.5 text-[11px] font-medium text-smoke transition-colors hover:bg-white/[0.04] hover:text-bone"
              >
                <Icon className="size-4" strokeWidth={1.6} />
                {label}
                {label === "Minhas conversas" && unread > 0 ? (
                  <span className="ml-auto flex size-4 items-center justify-center rounded-full bg-bone text-[8px] font-bold text-ink">
                    {unread}
                  </span>
                ) : null}
              </Link>
            ))}

            {user.role === "ADMIN" ? (
              <Link
                href="/admin"
                className="flex shrink-0 items-center gap-2.5 rounded-md border border-white/10 px-3 py-2.5 text-[11px] font-medium text-bone transition-colors hover:bg-white/[0.04]"
              >
                <UserRound className="size-4" strokeWidth={1.6} />
                Painel administrativo
              </Link>
            ) : null}
          </nav>

          <form action={logoutAction} className="mt-5 hidden border-t border-white/10 pt-4 lg:block">
            <button
              type="submit"
              className="flex w-full items-center gap-2.5 rounded-md px-3 py-2.5 text-[11px] font-medium text-smoke transition-colors hover:bg-white/[0.04] hover:text-red-300"
            >
              <LogOut className="size-4" strokeWidth={1.6} />
              Sair da conta
            </button>
          </form>
        </aside>

        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}
