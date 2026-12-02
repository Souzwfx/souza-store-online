import Link from "next/link";
import { Clock3, Mail, MapPin, MessageCircle, ShieldCheck } from "lucide-react";
import { getStoreSettings } from "@/lib/store-settings";

export const metadata = {
  title: "Atendimento",
  description: "Fale com a Souza Store Online pelo chat, e-mail ou WhatsApp.",
};

export default async function ContactPage() {
  const settings = await getStoreSettings();

  return (
    <div className="shell py-14 md:py-20">
      <div className="max-w-2xl">
        <p className="eyebrow">Atendimento</p>
        <h1 className="mt-4 text-5xl font-medium tracking-[-0.05em] md:text-6xl">
          Fale com a <span className="font-display italic">loja</span>.
        </h1>
        <p className="mt-6 text-base leading-relaxed text-smoke">
          Dúvidas sobre produtos, pedidos, entregas digitais ou trocas? Nosso atendimento é
          humano e registra todo o histórico para você não precisar repetir informações.
        </p>
      </div>

      <div className="mt-12 grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-white/10 bg-graphite/40 p-6">
          <MessageCircle className="size-5 text-smoke" strokeWidth={1.5} />
          <h2 className="mt-4 text-lg font-medium">Chat em tempo real</h2>
          <p className="mt-2 text-sm leading-relaxed text-smoke">
            Entre na sua conta e abra o chat pelo botão no canto da tela. O histórico fica
            salvo em <span className="text-bone">Minhas conversas</span>, com mensagens, arquivos
            e produtos enviados.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Link href="/entrar" className="btn-primary h-10 px-4 text-[10px]">Entrar e conversar</Link>
            <Link href="/conta/conversas" className="btn-secondary h-10 px-4 text-[10px]">Minhas conversas</Link>
          </div>
        </div>

        <div className="rounded-xl border border-white/10 bg-graphite/40 p-6">
          <Mail className="size-5 text-smoke" strokeWidth={1.5} />
          <h2 className="mt-4 text-lg font-medium">E-mail</h2>
          <p className="mt-2 text-sm leading-relaxed text-smoke">
            Para assuntos que não precisam de resposta imediata. Respondemos em horário
            comercial.
          </p>
          <a href={`mailto:${settings.supportEmail}`} className="mt-5 inline-block text-sm text-bone underline decoration-white/30 underline-offset-4 hover:decoration-white">
            {settings.supportEmail}
          </a>
          {settings.supportWhatsapp ? (
            <>
              <h2 className="mt-6 text-lg font-medium">WhatsApp</h2>
              <a href={`https://wa.me/${settings.supportWhatsapp.replace(/\D/g, "")}`} target="_blank" rel="noreferrer" className="mt-2 inline-block text-sm text-bone underline decoration-white/30 underline-offset-4 hover:decoration-white">
                {settings.supportWhatsapp}
              </a>
            </>
          ) : null}
        </div>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-white/10 p-5">
          <Clock3 className="size-4 text-smoke" strokeWidth={1.5} />
          <p className="mt-3 text-sm font-medium">Horário</p>
          <p className="mt-1 text-sm text-smoke">Segunda a sexta, 9h às 18h.<br />Sábado, 9h às 13h.</p>
        </div>
        <div className="rounded-xl border border-white/10 p-5">
          <MapPin className="size-4 text-smoke" strokeWidth={1.5} />
          <p className="mt-3 text-sm font-medium">Localização</p>
          <p className="mt-1 text-sm text-smoke">Brasil</p>
        </div>
        <div className="rounded-xl border border-white/10 p-5">
          <ShieldCheck className="size-4 text-smoke" strokeWidth={1.5} />
          <p className="mt-3 text-sm font-medium">Privacidade</p>
          <p className="mt-1 text-sm text-smoke">
            Conversas são privadas entre você e a loja. Entregas digitais só ocorrem após compra confirmada.
          </p>
        </div>
      </div>

      <p className="mt-10 text-xs leading-relaxed text-smoke">
        Nunca pedimos senha de e-mail, código de cartão ou dados bancários pelo chat. Se alguém
        solicitar isso em nome da loja, interrompa o contato e avise pelo e-mail oficial.
      </p>
    </div>
  );
}
