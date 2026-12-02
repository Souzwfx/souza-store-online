"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Boxes,
  LayoutDashboard,
  MessageCircle,
  Package,
  Settings2,
  Tags,
  Users,
  Warehouse,
} from "lucide-react";
import { cn } from "@/lib/utils";

const items = [
  { href: "/admin", label: "Visão geral", icon: LayoutDashboard },
  { href: "/admin/pedidos", label: "Pedidos", icon: Package, badge: "pendingOrders" as const },
  { href: "/admin/produtos", label: "Produtos", icon: Boxes },
  { href: "/admin/estoque", label: "Estoque", icon: Warehouse, badge: "lowStock" as const },
  { href: "/admin/categorias", label: "Categorias", icon: Tags },
  { href: "/admin/clientes", label: "Clientes", icon: Users },
  { href: "/admin/conversas", label: "Conversas", icon: MessageCircle, badge: "unreadChats" as const },
  { href: "/admin/configuracoes", label: "Configurações", icon: Settings2 },
];

export function AdminNav({ badges }: { badges: { pendingOrders: number; lowStock: number; unreadChats: number } }) {
  const pathname = usePathname();

  return (
    <nav className="flex gap-1 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0">
      {items.map(({ href, label, icon: Icon, badge }) => {
        const active = href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);
        const count = badge ? badges[badge] : 0;

        return (
          <Link
            key={href}
            href={href}
            className={cn(
              "flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2.5 text-[11px] font-medium transition-colors",
              active
                ? "bg-bone text-ink"
                : "text-smoke hover:bg-white/[0.05] hover:text-bone",
            )}
          >
            <Icon className="size-4 shrink-0" strokeWidth={1.7} />
            {label}
            {count > 0 ? (
              <span
                className={cn(
                  "ml-auto flex min-w-4 items-center justify-center rounded-full px-1 text-[8px] font-bold",
                  active ? "bg-ink text-bone" : "bg-bone text-ink",
                )}
              >
                {count > 99 ? "99+" : count}
              </span>
            ) : null}
          </Link>
        );
      })}
    </nav>
  );
}
