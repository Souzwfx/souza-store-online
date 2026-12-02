import Link from "next/link";
import { Instagram, Mail, MapPin } from "lucide-react";
import { getStoreSettings } from "@/lib/store-settings";

export async function SiteFooter() {
  const settings = await getStoreSettings();
  // Usar Date.now() para evitar erro de prerendering do Next.js 16
  const year = (new Date().getFullYear()).toString();

  return (
    <footer className="mt-24 border-t border-white/10 bg-ink-soft">
      <div className="shell grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Link href="/" className="inline-flex items-baseline gap-2">
            <span className="font-display text-4xl italic">Souza</span>
            <span className="text-[8px] font-semibold tracking-[0.34em] text-smoke uppercase">
              Store Online
            </span>
          </Link>
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-smoke">
            Uma seleção enxuta de produtos digitais. Atendimento humano
            e nenhuma compra sem suporte.
          </p>
          <div className="mt-6 flex items-center gap-3">
            <a
              href={`mailto:${settings.supportEmail}`}
              aria-label="Enviar e-mail"
              className="flex size-9 items-center justify-center rounded-full border border-white/10 text-smoke transition-colors hover:border-white/30 hover:text-bone"
            >
              <Mail className="size-4" />
            </a>
            {settings.instagram ? (
              <a
                href={settings.instagram}
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                className="flex size-9 items-center justify-center rounded-full border border-white/10 text-smoke transition-colors hover:border-white/30 hover:text-bone"
              >
                <Instagram className="size-4" />
              </a>
            ) : null}
          </div>
        </div>

        <div>
          <p className="eyebrow">Loja</p>
          <ul className="mt-5 space-y-3 text-sm text-smoke">
            <li><Link className="transition-colors hover:text-bone" href="/produtos">Catálogo completo</Link></li>
            <li><Link className="transition-colors hover:text-bone" href="/produtos?ordenar=stock">Novidades</Link></li>
            <li><Link className="transition-colors hover:text-bone" href="/carrinho">Meu carrinho</Link></li>
            <li><Link className="transition-colors hover:text-bone" href="/contato">Atendimento</Link></li>
          </ul>
        </div>

        <div>
          <p className="eyebrow">Conta</p>
          <ul className="mt-5 space-y-3 text-sm text-smoke">
            <li><Link className="transition-colors hover:text-bone" href="/entrar">Entrar</Link></li>
            <li><Link className="transition-colors hover:text-bone" href="/criar-conta">Criar conta</Link></li>
            <li><Link className="transition-colors hover:text-bone" href="/conta/pedidos">Meus pedidos</Link></li>
            <li><Link className="transition-colors hover:text-bone" href="/conta/conversas">Minhas conversas</Link></li>
          </ul>
        </div>

        <div>
          <p className="eyebrow">Informações</p>
          <ul className="mt-5 space-y-3 text-sm text-smoke">
            <li><Link className="transition-colors hover:text-bone" href="/termos">Termos de uso</Link></li>
            <li><Link className="transition-colors hover:text-bone" href="/privacidade">Política de privacidade</Link></li>
            <li><Link className="transition-colors hover:text-bone" href="/trocas">Trocas e devoluções</Link></li>
          </ul>
          <div className="mt-6 flex items-start gap-2 text-xs leading-relaxed text-smoke">
            <span>Brasil</span>
          </div>
        </div>
      </div>

      <div className="border-t border-white/[0.07]">
        <div className="shell flex flex-col gap-2 py-5 text-[10px] tracking-[0.08em] text-smoke uppercase sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} {settings.storeName}. Todos os direitos reservados.</p>
          <p>Design e desenvolvimento com atenção aos detalhes.</p>
        </div>
      </div>
    </footer>
  );
}
