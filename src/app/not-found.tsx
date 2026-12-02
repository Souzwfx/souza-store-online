import Link from "next/link";

export const metadata = { title: "Página não encontrada" };

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center px-6">
      <div className="w-full max-w-lg text-center">
        <p className="font-display text-[120px] leading-none italic text-white/10 md:text-[180px]">404</p>
        <h1 className="-mt-6 text-3xl font-medium tracking-[-0.04em] md:text-4xl">
          Esta página saiu do <span className="font-display italic">catálogo</span>.
        </h1>
        <p className="mx-auto mt-4 max-w-sm text-sm leading-relaxed text-smoke">
          O endereço pode ter mudado ou o produto não está mais disponível. Volte à loja ou fale
          com o atendimento.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn-primary h-11 px-5 text-[10px]">Voltar para a loja</Link>
          <Link href="/produtos" className="btn-secondary h-11 px-5 text-[10px]">Ver catálogo</Link>
        </div>
        <p className="mt-8 text-xs text-smoke">
          Precisa de ajuda?{" "}
          <Link href="/contato" className="text-bone underline decoration-white/30 underline-offset-4">
            Fale com a loja
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
