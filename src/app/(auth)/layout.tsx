import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { ArrowLeft } from "lucide-react";

export default async function AuthLayout({ children }: LayoutProps<"/">) {
  await connection();

  return (
    <div className="grid min-h-screen lg:grid-cols-[1.05fr_0.95fr]">
      <aside className="relative hidden overflow-hidden border-r border-white/10 lg:block">
        <Image
          src="/images/products/headphones.jpg"
          alt="Headphone Studio Pro"
          fill
          priority
          sizes="52vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/25 to-black/10" />
        <div className="absolute inset-x-0 top-0 flex items-center justify-between p-10">
          <Link href="/" className="flex items-baseline gap-2">
            <span className="font-display text-4xl italic">Souza</span>
            <span className="text-[8px] font-semibold tracking-[0.34em] text-white/60 uppercase">
              Store Online
            </span>
          </Link>
          <span className="text-[9px] font-semibold tracking-[0.2em] text-white/50 uppercase">
            Est. 2026
          </span>
        </div>

        <div className="absolute inset-x-0 bottom-0 p-10 xl:p-14">
          <p className="text-[9px] font-semibold tracking-[0.24em] text-white/50 uppercase">
            Uma conta, todo o histórico
          </p>
          <p className="mt-4 max-w-xl font-display text-5xl leading-[0.98] tracking-[-0.03em] italic xl:text-6xl">
            Compras e conversas no mesmo lugar.
          </p>
          <div className="mt-8 flex gap-8 border-t border-white/20 pt-5 text-[10px] tracking-[0.1em] text-white/55 uppercase">
            <span>Pedidos organizados</span>
            <span>Conversas salvas</span>
          </div>
        </div>
      </aside>

      <div className="flex min-h-screen flex-col bg-ink">
        <div className="flex items-center justify-between p-5 sm:p-8 lg:justify-end">
          <Link href="/" className="flex items-baseline gap-2 lg:hidden">
            <span className="font-display text-3xl italic">Souza</span>
            <span className="text-[7px] font-semibold tracking-[0.3em] text-smoke uppercase">
              Store Online
            </span>
          </Link>
          <Link
            href="/"
            className="flex items-center gap-2 text-[10px] font-medium tracking-[0.1em] text-smoke uppercase transition-colors hover:text-bone"
          >
            <ArrowLeft className="size-3.5" />
            Voltar para a loja
          </Link>
        </div>

        <div className="flex flex-1 items-center justify-center px-5 py-10 sm:px-8">
          <div className="w-full max-w-[420px]">{children}</div>
        </div>

        <p className="p-6 text-center text-[9px] tracking-[0.1em] text-smoke/60 uppercase">
          © {new Date().getFullYear()} Souza Store Online
        </p>
      </div>
    </div>
  );
}
