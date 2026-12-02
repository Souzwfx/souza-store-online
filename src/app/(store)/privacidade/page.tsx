import Link from "next/link";
import { getStoreSettings } from "@/lib/store-settings";

export const metadata = {
  title: "Política de privacidade",
  description: "Como a Souza Store Online trata seus dados pessoais.",
};

export default async function PrivacyPage() {
  const settings = await getStoreSettings();

  return (
    <div className="shell py-14 md:py-20">
      <div className="max-w-3xl">
        <p className="eyebrow">Informações</p>
        <h1 className="mt-4 text-5xl font-medium tracking-[-0.05em] md:text-6xl">
          Política de <span className="font-display italic">privacidade</span>
        </h1>
        <p className="mt-5 text-sm text-smoke">Última atualização: dezembro de 2026.</p>

        <div className="mt-10 space-y-8 text-sm leading-relaxed text-smoke">
          <section>
            <h2 className="text-base font-medium text-bone">1. Dados que coletamos</h2>
            <p className="mt-2">
              Coletamos dados necessários para criar sua conta, processar pedidos e prestar
              atendimento: nome, e-mail, senha protegida por hash, telefone, histórico de
              pedidos, conversas de atendimento e arquivos que você envia.
            </p>
          </section>

          <section>
            <h2 className="text-base font-medium text-bone">2. Como usamos os dados</h2>
            <p className="mt-2">
              Usamos seus dados para autenticar o acesso, processar pagamentos, entregar produtos
              digitais, enviar e-mails transacionais, responder mensagens, prevenir fraudes e
              cumprir obrigações legais. Não vendemos seus dados.
            </p>
          </section>

          <section>
            <h2 className="text-base font-medium text-bone">3. Cookies e sessão</h2>
            <p className="mt-2">
              Utilizamos um cookie de sessão seguro, httpOnly, para manter você conectado. O
              carrinho pode ser armazenado no seu navegador. Não usamos o cookie para rastreamento
              publicitário de terceiros.
            </p>
          </section>

          <section>
            <h2 className="text-base font-medium text-bone">4. Compartilhamento</h2>
            <p className="mt-2">
              Compartilhamos apenas o necessário com provedores de pagamento, hospedagem, e-mail e
              transporte, sempre sob obrigações de segurança e confidencialidade. Autoridades
              públicas podem receber dados mediante obrigação legal.
            </p>
          </section>

          <section>
            <h2 className="text-base font-medium text-bone">5. Segurança</h2>
            <p className="mt-2">
              Senhas são armazenadas com hash bcrypt, sessões usam tokens aleatórios e as rotas
              administrativas são protegidas. Anexos e links de entrega digital são acessíveis
              apenas ao cliente envolvido e à equipe autorizada. Ainda assim, nenhum sistema é
              totalmente imune; mantenha sua senha em sigilo.
            </p>
          </section>

          <section>
            <h2 className="text-base font-medium text-bone">6. Seus direitos</h2>
            <p className="mt-2">
              Você pode solicitar acesso, correção ou exclusão dos seus dados, observadas as
              obrigações legais de guarda. Para exercer esses direitos, escreva para{" "}
              <a href={`mailto:${settings.supportEmail}`} className="text-bone underline decoration-white/30 underline-offset-4">
                {settings.supportEmail}
              </a>
              .
            </p>
          </section>

          <section>
            <h2 className="text-base font-medium text-bone">7. Retenção</h2>
            <p className="mt-2">
              Mantemos dados de pedidos e fiscais pelo prazo legal. Conversas de atendimento são
              mantidas para histórico e suporte, podendo ser encerradas a qualquer momento. Arquivos
              de chat podem ser removidos após o encerramento, conforme necessidade operacional.
            </p>
          </section>

          <section>
            <h2 className="text-base font-medium text-bone">8. Contato</h2>
            <p className="mt-2">
              Responsável pelo tratamento: {settings.storeName}, {settings.storeCity} —{" "}
              {settings.storeState}. Fale conosco pelo{" "}
              <Link href="/contato" className="text-bone underline decoration-white/30 underline-offset-4">
                atendimento
              </Link>.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
