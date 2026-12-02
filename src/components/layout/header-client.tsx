"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Menu,
  Search,
  ShoppingBag,
  UserRound,
  X,
  LayoutDashboard,
  MessageCircle,
} from "lucide-react";
import { useCart } from "@/components/cart/cart-provider";
import { cn, initials } from "@/lib/utils";

type HeaderUser = { id: string; name: string; email: string; role: string } | null;
type Category = { id: string; name: string; slug: string };

export function HeaderClient({
  user,
  categories,
  storeName,
  announcement,
}: {
  user: HeaderUser;
  categories: Category[];
  storeName: string;
  announcement: string;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const { count, isReady } = useCart();

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- fecha menus ao navegar para outra rota
    setMobileOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  function submitSearch(formData: FormData) {
    const query = String(formData.get("q") || "").trim();
    router.push(query ? `/produtos?q=${encodeURIComponent(query)}` : "/produtos");
    setSearchOpen(false);
  }

  return (
    <>
      <div className="border-b border-white/[0.07] bg-ink-soft">
        <div className="shell flex h-9 items-center justify-center">
          <p className="text-center text-[10px] font-medium tracking-[0.18em] text-smoke uppercase">
            {announcement}
          </p>
        </div>
      </div>

      <header
        className={cn(
          "sticky top-0 z-40 border-b transition-all duration-300",
          scrolled
            ? "border-white/10 bg-ink/90 backdrop-blur-xl"
            : "border-transparent bg-ink",
        )}
      >
        <div className="shell flex h-[74px] items-center justify-between gap-6">
          <button
            type="button"
            aria-label="Abrir menu"
            className="flex size-10 items-center justify-center text-bone lg:hidden"
            onClick={() => setMobileOpen(true)}
          >
            <Menu className="size-5" />
          </button>

          <Link href="/" className="group flex shrink-0 items-baseline gap-2" aria-label={storeName}>
            <span className="font-display text-[30px] leading-none tracking-[-0.03em] italic">
              Souza
            </span>
            <span className="hidden text-[8px] font-semibold tracking-[0.32em] text-smoke uppercase transition-colors group-hover:text-bone sm:block">
              Store Online
            </span>
          </Link>

          <nav className="hidden items-center gap-7 lg:flex" aria-label="Navegação principal">
            <Link
              href="/produtos"
              className={cn(
                "text-[11px] font-semibold tracking-[0.14em] uppercase transition-colors hover:text-white",
                pathname === "/produtos" ? "text-bone" : "text-smoke",
              )}
            >
              Catálogo
            </Link>
            {categories.slice(0, 4).map((category) => (
              <Link
                key={category.id}
                href={`/produtos?categoria=${category.slug}`}
                className="text-[11px] font-semibold tracking-[0.14em] text-smoke uppercase transition-colors hover:text-white"
              >
                {category.name}
              </Link>
            ))}
            <Link
              href="/contato"
              className="text-[11px] font-semibold tracking-[0.14em] text-smoke uppercase transition-colors hover:text-white"
            >
              Contato
            </Link>
          </nav>

          <div className="flex items-center gap-1 sm:gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen((open) => !open)}
              aria-label="Pesquisar"
              className="flex size-10 items-center justify-center text-bone transition-colors hover:text-white"
            >
              {searchOpen ? <X className="size-[18px]" /> : <Search className="size-[18px]" />}
            </button>

{user ? (
              <Link
                href={user.role === "ADMIN" ? "/admin" : "/conta"}
                className="group hidden items-center gap-2 rounded-full border border-white/10 py-1 pr-3 pl-1 transition-colors hover:border-white/25 sm:flex"
                title={user.name}
              >
                <span className="flex size-7 items-center justify-center rounded-full bg-bone text-[10px] font-bold text-ink">
                  {initials(user.name)}
                </span>
                <span className="max-w-24 truncate text-[10px] font-semibold tracking-[0.1em] uppercase">
                  {user.name.split(" ")[0]}
                </span>
              </Link>
            ) : (
              <Link
                href="/entrar"
                aria-label="Entrar na conta"
                className="flex size-10 items-center justify-center text-bone transition-colors hover:text-white"
              >
                <UserRound className="size-[18px]" />
              </Link>
            )}

            <Link
              href="/carrinho"
              aria-label={`Carrinho com ${count} item(ns)`}
              className="relative flex size-10 items-center justify-center text-bone transition-colors hover:text-white"
            >
              <ShoppingBag className="size-[18px]" />
              {isReady && count > 0 ? (
                <span className="absolute top-0.5 right-0 flex size-[18px] items-center justify-center rounded-full bg-bone text-[9px] font-bold text-ink">
                  {count > 9 ? "9+" : count}
                </span>
              ) : null}
            </Link>
          </div>
        </div>

        {searchOpen ? (
          <div className="animate-fade-in border-t border-white/[0.08] bg-ink-soft">
            <form action={submitSearch} className="shell flex items-center gap-3 py-4">
              <Search className="size-4 text-smoke" />
              <input
                autoFocus
                name="q"
                placeholder="Pesquisar produtos, categorias ou SKU..."
                className="h-10 flex-1 bg-transparent text-sm text-bone outline-none placeholder:text-smoke/70"
              />
              <button type="submit" className="btn-primary h-10 px-5 py-0 text-[10px]">
                Buscar
              </button>
            </form>
          </div>
        ) : null}
      </header>

      {mobileOpen ? (
        <div className="fixed inset-0 z-50 flex flex-col bg-ink lg:hidden">
          <div className="shell flex h-[74px] items-center justify-between border-b border-white/10">
            <span className="font-display text-3xl italic">Souza</span>
            <button
              type="button"
              aria-label="Fechar menu"
              onClick={() => setMobileOpen(false)}
              className="flex size-10 items-center justify-center"
            >
              <X className="size-6" />
            </button>
          </div>

          <div className="shell flex flex-1 flex-col overflow-y-auto py-8">
            <form action={submitSearch} className="mb-8 flex gap-2">
              <input name="q" placeholder="O que você procura?" className="field h-12" />
              <button type="submit" className="btn-primary size-12 shrink-0 p-0" aria-label="Buscar">
                <Search className="size-4" />
              </button>
            </form>

            <nav className="flex flex-col divide-y divide-white/[0.08]">
              <Link href="/produtos" className="py-5 font-display text-4xl tracking-tight">
                Catálogo
              </Link>
              {categories.map((category) => (
                <Link
                  key={category.id}
                  href={`/produtos?categoria=${category.slug}`}
                  className="py-5 font-display text-4xl tracking-tight"
                >
                  {category.name}
                </Link>
              ))}
              <Link href="/contato" className="py-5 font-display text-4xl tracking-tight">
                Contato
              </Link>
            </nav>

            <div className="mt-auto flex flex-col gap-3 pt-10">
              {user ? (
                <>
                  <Link href="/conta" className="btn-ghost w-full">
                    <UserRound className="size-4" />
                    Minha conta
                  </Link>
                  <Link href="/conta/conversas" className="btn-ghost w-full">
                    <MessageCircle className="size-4" />
                    Minhas conversas
                  </Link>
                  {user.role === "ADMIN" ? (
                    <Link href="/admin" className="btn-primary w-full">
                      <LayoutDashboard className="size-4" />
                      Painel administrativo
                    </Link>
                  ) : null}
                </>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  <Link href="/entrar" className="btn-ghost w-full">
                    Entrar
                  </Link>
                  <Link href="/criar-conta" className="btn-primary w-full">
                    Criar conta
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
