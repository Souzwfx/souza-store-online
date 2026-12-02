import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Headphones,
  PackageCheck,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { ProductCard } from "@/components/product/product-card";
import { getCategories, getFeaturedProducts } from "@/lib/catalog";
import { getStoreSettings } from "@/lib/store-settings";
import { formatBRL } from "@/lib/utils";

export default async function HomePage() {
  const [featured, categories, settings] = await Promise.all([
    getFeaturedProducts(4),
    getCategories(),
    getStoreSettings(),
  ]);

  const heroProduct = featured[0];
  const digitalProduct = featured[0];

  return (
    <>
      <section className="relative overflow-hidden border-b border-white/10">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_75%_15%,rgba(255,255,255,0.10),transparent_46%),radial-gradient(ellipse_at_20%_90%,rgba(255,255,255,0.05),transparent_42%)]"
        />
        <div className="pointer-events-none absolute inset-0 opacity-[0.18] [background-image:linear-gradient(to_right,rgba(255,255,255,.08)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,.08)_1px,transparent_1px)] [background-size:80px_80px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" />

        <div className="shell relative grid gap-14 py-14 md:py-20 lg:min-h-[720px] lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-16 lg:py-24">
          <div className="animate-fade-up">
            <div className="flex items-center gap-3">
              <span className="size-1.5 rounded-full bg-bone" />
              <p className="eyebrow">Edição 01 — Curadoria 2026</p>
            </div>

            <h1 className="mt-7 max-w-[720px] text-[clamp(3.6rem,8vw,7.6rem)] leading-[0.88] font-medium tracking-[-0.065em] text-balance">
              Poucos objetos.
              <br />
              <span className="font-display font-normal tracking-[-0.035em] italic">
                Nenhum ruído.
              </span>
            </h1>

            <p className="mt-8 max-w-md text-[15px] leading-7 text-smoke">
              Uma seleção precisa de tecnologia, design e produtos digitais para
              quem valoriza o que permanece. Escolhido com critério, entregue com
              cuidado.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Link href="/produtos" className="btn-primary group">
                Explorar catálogo
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
              <Link href="/contato" className="btn-ghost">
                Falar com a loja
              </Link>
            </div>

            <div className="mt-16 grid max-w-lg grid-cols-3 gap-4 border-t border-white/10 pt-6">
              <div>
                <p className="font-display text-2xl italic">01</p>
                <p className="mt-1 text-[10px] font-semibold tracking-[0.12em] text-smoke uppercase">
                  Curadoria própria
                </p>
              </div>
              <div>
                <p className="font-display text-2xl italic">02</p>
                <p className="mt-1 text-[10px] font-semibold tracking-[0.12em] text-smoke uppercase">
                  Atendimento humano
                </p>
              </div>
              <div>
                <p className="font-display text-2xl italic">03</p>
                <p className="mt-1 text-[10px] font-semibold tracking-[0.12em] text-smoke uppercase">
                  Entrega digital
                </p>
              </div>
            </div>
          </div>

          {heroProduct ? (
            <div className="animate-fade-in relative mx-auto w-full max-w-[560px] lg:mx-0 lg:ml-auto">
              <div className="absolute -top-3 -right-3 z-10 hidden rounded-full border border-white/15 bg-ink/70 px-4 py-2 text-[9px] font-semibold tracking-[0.18em] text-bone uppercase backdrop-blur md:block">
                Seleção da casa
              </div>
              <Link
                href={`/produtos/${heroProduct.slug}`}
                className="group relative block aspect-[5/6] overflow-hidden rounded-[3px] border border-white/10 bg-ink-raised"
              >
                {heroProduct.images[0] ? (
                  <Image
                    src={heroProduct.images[0].url}
                    alt={heroProduct.images[0].alt || heroProduct.name}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 46vw"
                    className="object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-[1.035]"
                  />
                ) : null}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/5 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 md:p-7">
                  <div>
                    <p className="eyebrow text-bone/60">{heroProduct.category?.name}</p>
                    <h2 className="mt-2 text-xl font-medium tracking-[-0.02em] text-white">
                      {heroProduct.name}
                    </h2>
                    <p className="mt-1 text-sm text-white/65">{formatBRL(heroProduct.priceCents)}</p>
                  </div>
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/10 backdrop-blur transition-all group-hover:bg-white group-hover:text-ink">
                    <ArrowUpRight className="size-4" />
                  </span>
                </div>
              </Link>

              <div className="absolute top-1/2 -left-5 hidden -translate-y-1/2 lg:block">
                <p className="rotate-180 text-[8px] font-semibold tracking-[0.42em] text-smoke uppercase [writing-mode:vertical-rl]">
                  Souza Store Online — Est. 2026
                </p>
              </div>
            </div>
          ) : null}
        </div>
      </section>

      <div className="overflow-hidden border-b border-white/10 bg-bone py-3 text-ink">
        <div className="flex w-max animate-[marquee_42s_linear_infinite] items-center">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="flex items-center gap-7 pr-7 text-[10px] font-bold tracking-[0.2em] uppercase"
              aria-hidden={index > 0}
            >
              <span>Curadoria independente</span>
              <Sparkles className="size-3" />
              <span>{settings.storeName}</span>
              <Sparkles className="size-3" />
              <span>Entrega segura</span>
              <Sparkles className="size-3" />
              <span>Atendimento real</span>
              <Sparkles className="size-3" />
            </div>
          ))}
        </div>
      </div>

      <section className="shell py-20 md:py-28">
        <div className="flex flex-col gap-5 border-b border-white/10 pb-8 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="eyebrow">01 / Seleção da casa</p>
            <h2 className="mt-4 font-display text-5xl tracking-[-0.04em] italic md:text-6xl">
              O que ficou.
            </h2>
          </div>
          <Link
            href="/produtos"
            className="group flex w-fit items-center gap-2 text-[10px] font-semibold tracking-[0.16em] text-smoke uppercase transition-colors hover:text-bone"
          >
            Ver catálogo completo
            <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        <div className="mt-9 grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-6 lg:grid-cols-4">
          {featured.map((product, index) => (
            <ProductCard key={product.id} product={product} priority={index === 0} />
          ))}
        </div>
      </section>

      <section className="border-y border-white/10 bg-ink-soft">
        <div className="shell py-20 md:py-28">
          <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
            <div>
              <p className="eyebrow">02 / Categorias</p>
              <h2 className="mt-4 max-w-sm text-4xl leading-[1.05] font-medium tracking-[-0.04em] md:text-5xl">
                Encontre pelo que
                <span className="font-display italic"> importa.</span>
              </h2>
              <p className="mt-5 max-w-sm text-sm leading-relaxed text-smoke">
                Organizamos a loja em poucas categorias. Sem labirintos, sem
                excesso de filtros.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {categories.map((category, index) => (
                <Link
                  key={category.id}
                  href={`/produtos?categoria=${category.slug}`}
                  className={[
                    "group relative overflow-hidden rounded-lg border border-white/10",
                    index === 0 ? "sm:col-span-2" : "",
                  ].join(" ")}
                >
                  {category.imageUrl ? (
                    <Image
                      src={category.imageUrl}
                      alt={category.name}
                      width={1000}
                      height={index === 0 ? 420 : 480}
                      className={[
                        "w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]",
                        index === 0 ? "h-52 md:h-60" : "h-48",
                      ].join(" ")}
                    />
                  ) : (
                    <div className="h-48 bg-ink-raised" />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5">
                    <div>
                      <h3 className="text-lg font-medium text-white">{category.name}</h3>
                      <p className="mt-1 text-[11px] text-white/60">
                        {category._count.products} produto{category._count.products === 1 ? "" : "s"}
                      </p>
                    </div>
                    <span className="flex size-9 items-center justify-center rounded-full border border-white/20 text-white transition-all group-hover:bg-white group-hover:text-ink">
                      <ArrowUpRight className="size-4" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="bg-bone text-ink">
        <div className="shell grid gap-12 py-20 md:py-28 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div>
            <p className="text-[10px] font-bold tracking-[0.22em] text-ink/50 uppercase">
              03 / O jeito Souza
            </p>
            <h2 className="mt-5 max-w-3xl text-[clamp(2.8rem,6vw,5.8rem)] leading-[0.95] font-medium tracking-[-0.055em]">
              Compra não é
              <br />
              só transação.
              <span className="font-display italic"> É confiança.</span>
            </h2>
          </div>

          <div className="lg:pl-10">
            <p className="text-sm leading-7 text-ink/65">
              Cada produto passa por uma escolha consciente. E depois da compra,
              você continua falando com uma pessoa de verdade — pelo chat da loja
              e pelo e-mail da sua conta.
            </p>

            <div className="mt-8 divide-y divide-ink/15 border-y border-ink/15">
              {[
                { icon: ShieldCheck, title: "Compra protegida", text: "Dados e pagamento tratados no servidor." },
                { icon: PackageCheck, title: "Entrega acompanhada", text: "Status de envio e histórico sempre acessíveis." },
                { icon: Headphones, title: "Suporte no mesmo lugar", text: "Conversas salvas na sua conta." },
              ].map(({ icon: Icon, title, text }) => (
                <div key={title} className="flex items-start gap-4 py-5">
                  <Icon className="mt-0.5 size-5 shrink-0 text-ink/60" strokeWidth={1.5} />
                  <div>
                    <p className="text-sm font-semibold">{title}</p>
                    <p className="mt-1 text-xs leading-relaxed text-ink/55">{text}</p>
                  </div>
                </div>
              ))}
            </div>

            <Link
              href="/contato"
              className="mt-7 inline-flex items-center gap-2 text-[10px] font-bold tracking-[0.16em] uppercase underline decoration-ink/30 underline-offset-4 transition-all hover:gap-3"
            >
              Conhecer o atendimento
              <ArrowRight className="size-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {digitalProduct ? (
        <section className="shell py-20 md:py-28">
          <div className="grid overflow-hidden rounded-lg border border-white/10 bg-ink-soft lg:grid-cols-2">
            <div className="relative min-h-[360px] lg:min-h-[560px]">
              {digitalProduct.images[0] ? (
                <Image
                  src={digitalProduct.images[0].url}
                  alt={digitalProduct.images[0].alt || digitalProduct.name}
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              ) : null}
              <div className="absolute top-5 left-5 rounded-full border border-white/20 bg-ink/55 px-3 py-1.5 text-[9px] font-bold tracking-[0.16em] text-bone uppercase backdrop-blur">
                Entrega digital
              </div>
            </div>

            <div className="flex flex-col justify-center p-8 md:p-14 lg:p-16">
              <p className="eyebrow">04 / Produto em destaque</p>
              <h2 className="mt-5 text-4xl leading-[1.02] font-medium tracking-[-0.045em] md:text-5xl">
                {digitalProduct.name}
              </h2>
              <p className="mt-5 max-w-md text-sm leading-7 text-smoke">
                {digitalProduct.shortDescription}
              </p>
              <div className="mt-8 flex items-baseline gap-3">
                <span className="text-3xl font-medium">{formatBRL(digitalProduct.priceCents)}</span>
                {digitalProduct.compareAtPriceCents ? (
                  <span className="text-sm text-smoke line-through">
                    {formatBRL(digitalProduct.compareAtPriceCents)}
                  </span>
                ) : null}
              </div>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href={`/produtos/${digitalProduct.slug}`} className="btn-primary">
                  Ver detalhes
                  <ArrowRight className="size-4" />
                </Link>
                <div className="flex items-center gap-2 text-[10px] font-medium tracking-[0.1em] text-smoke uppercase">
                  <BadgeCheck className="size-4" />
                  Acesso após confirmação
                </div>
              </div>
            </div>
          </div>
        </section>
      ) : null}

      <section className="shell">
        <div className="relative overflow-hidden rounded-lg border border-white/10 px-6 py-16 text-center md:px-12 md:py-24">
          <div
            aria-hidden
            className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.08),transparent_62%)]"
          />
          <div className="relative">
            <p className="eyebrow">Atendimento direto</p>
            <h2 className="mx-auto mt-5 max-w-2xl text-4xl leading-[1.02] font-medium tracking-[-0.045em] md:text-6xl">
              Ficou com dúvida?
              <span className="font-display italic"> A gente responde.</span>
            </h2>
            <p className="mx-auto mt-5 max-w-md text-sm leading-relaxed text-smoke">
              Abra o chat no canto da tela ou envie uma mensagem. Seu histórico fica
              salvo na sua conta para continuar quando quiser.
            </p>
            <Link href="/contato" className="btn-primary mt-8">
              Ir para o atendimento
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
