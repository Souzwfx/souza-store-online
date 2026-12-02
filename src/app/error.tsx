"use client";

import { useEffect } from "react";
import Link from "next/link";
import { RefreshCw } from "lucide-react";

export default function GlobalError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center px-6">
      <div className="w-full max-w-lg text-center">
        <p className="eyebrow">Algo deu errado</p>
        <h1 className="mt-4 text-3xl font-medium tracking-[-0.04em] md:text-4xl">
          Não conseguimos carregar esta <span className="font-display italic">página</span>.
        </h1>
        <p className="mx-auto mt-4 max-w-sm text-sm leading-relaxed text-smoke">
          Pode ser uma instabilidade momentânea. Tente novamente; se continuar, fale com o
          atendimento e informe o horário do erro.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={() => retry()} className="btn-primary h-11 px-5 text-[10px]">
            <RefreshCw className="size-3.5" /> Tentar novamente
          </button>
          <Link href="/" className="btn-secondary h-11 px-5 text-[10px]">Ir para a loja</Link>
        </div>
        <p className="mt-8 text-xs text-smoke">
          <Link href="/contato" className="text-bone underline decoration-white/30 underline-offset-4">
            Falar com o atendimento
          </Link>
        </p>
      </div>
    </div>
  );
}
