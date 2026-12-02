import Link from "next/link";
import { RefreshCw, ShieldCheck, Truck } from "lucide-react";
import { getStoreSettings } from "@/lib/store-settings";

export const metadata = {
  title: "Trocas e devoluções",
  description: "Como solicitar troca ou devolução na Souza Store Online.",
};

export default async function ExchangesPage() {
  const settings = await getStoreSettings();

  return (
    <div className="shell py-14 md:py-20">
      <div className="max-w-3xl">
        <p className="eyebrow">Informações</p>
        <h1 className="mt-4 text-5xl font-medium tracking-[-0.05em] md:text-6xl">
          Trocas e <span className="font-display italic">devoluções</span>
        </h1>
        <p className="mt-6 text-base leading-relaxed text-smoke">
          {settings.returnPolicy} Queremos resolver qualquer problema de forma simples e
          transparente.
        </p>

        <div className="mt-10 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-white/10 p-5">
            <RefreshCw className="size-4 text-smoke" strokeWidth={1.5} />
            <p className="mt-3 text-sm font-medium">Prazo</p>
            <p className="mt-1 text-sm text-smoke">Solicite em até 7 dias corridos após o recebimento.</p>
          </div>
          <div className="rounded-xl border border-white/10 p-5">
            <Truck className="size-4 text-smoke" strokeWidth={1.5} />
            <p className="mt-3 text-sm font-medium">Envio</p>
            <p className="mt-1 text-sm text-smoke">Produtos físicos devem voltar sem uso e na embalagem original.</p>
          </div>
          <div className="rounded-xl border border-white/10 p-5">
            <ShieldCheck className="size-4 text-smoke" strokeWidth={1.5} />
            <p className="mt-3 text-sm font-medium">Reembolso</p>
            <p className="mt-1 text-sm text-smoke">Feito no mesmo meio de pagamento após a conferência.</p>
          </div>
        </div>

        <div className="mt-10 space-y-8 text-sm leading-relaxed text-smoke">
          <section>
            <h2 className="text-base font-medium text-bone">Como solicitar</h2>
            <p className="mt-2">
              Abra o chat na sua conta ou envie um e-mail para{" "}
              <a href={`mailto:${settings.supportEmail}`} className="text-bone underline decoration-white/30 underline-offset-4">
                {settings.supportEmail}
              </a>{" "}
              com o número do pedido e o motivo. Se possível, anexe fotos que ajudem a identificar o
              problema. Nosso time responde com as instruções e o endereço de devolução quando
              aplicável.
            </p>
          </section>

          <section>
            <h2 className="text-base font-medium text-bone">Produtos com defeito</h2>
            <p className="mt-2">
              Se o item chegou danificado ou apresenta defeito, a loja cobre o custo do envio de
              retorno e prioriza a troca, a substituição ou o reembolso integral, conforme sua
              escolha e disponibilidade de estoque.
            </p>
          </section>

          <section>
            <h2 className="text-base font-medium text-bone">Desistência da compra</h2>
            <p className="mt-2">
              Nos termos do Código de Defesa do Consumidor, você pode desistir da compra em até 7
              dias corridos após o recebimento. O produto deve estar sem sinais de uso. O reembolso
              inclui o valor do frete quando houver cobrança.
            </p>
          </section>

          <section>
            <h2 className="text-base font-medium text-bone">Produtos digitais</h2>
            <p className="mt-2">
              Produtos digitais podem ser reembolsados quando houver falha de entrega, arquivo
              corrompido ou descrição incorreta. Como o acesso é imediato e pessoal, pedidos de
              devolução por arrependimento após o download podem ser avaliados caso a caso, desde
              que o conteúdo não tenha sido redistribuído.
            </p>
          </section>

          <section>
            <h2 className="text-base font-medium text-bone">Prazos de análise</h2>
            <p className="mt-2">
              A conferência ocorre em até 5 dias úteis após o recebimento do item. O reembolso é
              solicitado em seguida e pode levar alguns dias para aparecer na fatura ou conta,
              conforme o meio de pagamento.
            </p>
          </section>

          <section>
            <h2 className="text-base font-medium text-bone">Fale com a loja</h2>
            <p className="mt-2">
              Acompanhe pedidos em{" "}
              <Link href="/conta/pedidos" className="text-bone underline decoration-white/30 underline-offset-4">
                Meus pedidos
              </Link>{" "}
              e continue a conversa em{" "}
              <Link href="/conta/conversas" className="text-bone underline decoration-white/30 underline-offset-4">
                Minhas conversas
              </Link>
              .
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
