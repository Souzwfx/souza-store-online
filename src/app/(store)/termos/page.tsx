import Link from "next/link";
import { getStoreSettings } from "@/lib/store-settings";

export const metadata = {
  title: "Termos de uso",
  description: "Condições de uso da Souza Store Online.",
};

export default async function TermsPage() {
  const settings = await getStoreSettings();

  return (
    <div className="shell py-14 md:py-20">
      <div className="max-w-3xl">
        <p className="eyebrow">Informações</p>
        <h1 className="mt-4 text-5xl font-medium tracking-[-0.05em] md:text-6xl">Termos de uso</h1>
        <p className="mt-5 text-sm text-smoke">Última atualização: dezembro de 2026.</p>

        <div className="mt-10 space-y-8 text-sm leading-relaxed text-smoke">
          <section>
            <h2 className="text-base font-medium text-bone">1. Sobre a loja</h2>
            <p className="mt-2">
              A {settings.storeName} comercializa produtos físicos e digitais por meio deste site.
              Ao navegar, criar uma conta ou comprar, você concorda com estes termos e com a
              Política de Privacidade.
            </p>
          </section>

          <section>
            <h2 className="text-base font-medium text-bone">2. Cadastro e segurança</h2>
            <p className="mt-2">
              Você é responsável por manter a confidencialidade da sua senha e por informar dados
              corretos. É proibido compartilhar a conta com terceiros, tentar acessar áreas
              restritas ou usar o chat para spam, fraude ou conteúdo ilegal.
            </p>
          </section>

          <section>
            <h2 className="text-base font-medium text-bone">3. Produtos e preços</h2>
            <p className="mt-2">
              Imagens, descrições e preços são exibidos com o máximo de precisão possível. Podem
              ocorrer pequenas variações de cor entre telas. Preços promocionais valem enquanto
              durar o estoque e podem ser alterados sem aviso, respeitando pedidos já confirmados.
            </p>
          </section>

          <section>
            <h2 className="text-base font-medium text-bone">4. Pedidos e pagamentos</h2>
            <p className="mt-2">
              O pedido só é considerado confirmado após a aprovação do pagamento. A loja pode
              cancelar pedidos com suspeita de fraude, erro evidente de preço ou falta de estoque,
              com reembolso integral quando houver cobrança.
            </p>
            <p className="mt-2">
              A confirmação de pagamento é feita por meio de integração segura. Nunca solicitamos
              senha de banco, senha de e-mail ou código de cartão pelo chat.
            </p>
          </section>

          <section>
            <h2 className="text-base font-medium text-bone">5. Produtos digitais</h2>
            <p className="mt-2">
              A entrega de produtos digitais ocorre pelo chat e/ou pelo e-mail cadastrado, após a
              confirmação da compra. O acesso é pessoal e não deve ser redistribuído, revendido ou
              publicado. Links e arquivos privados são protegidos e podem expirar.
            </p>
          </section>

          <section>
            <h2 className="text-base font-medium text-bone">6. Atendimento e histórico</h2>
            <p className="mt-2">
              As conversas de atendimento são registradas para dar continuidade ao suporte,
              comprovar entregas e resolver conflitos. O acesso é restrito ao cliente e à equipe
              administrativa da loja.
            </p>
          </section>

          <section>
            <h2 className="text-base font-medium text-bone">7. Propriedade intelectual</h2>
            <p className="mt-2">
              Marca, textos, layout, imagens e materiais digitais pertencem à loja ou aos seus
              licenciantes. É vedado copiar, modificar ou explorar comercialmente esse conteúdo sem
              autorização.
            </p>
          </section>

          <section>
            <h2 className="text-base font-medium text-bone">8. Contato</h2>
            <p className="mt-2">
              Dúvidas sobre estes termos podem ser enviadas para{" "}
              <a href={`mailto:${settings.supportEmail}`} className="text-bone underline decoration-white/30 underline-offset-4">
                {settings.supportEmail}
              </a>{" "}
              ou pelo <Link href="/contato" className="text-bone underline decoration-white/30 underline-offset-4">atendimento</Link>.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
