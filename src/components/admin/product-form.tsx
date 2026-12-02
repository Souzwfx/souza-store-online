"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Loader2, Save } from "lucide-react";
import { saveProductAction, type AdminActionState } from "@/app/actions/admin";

type Category = { id: string; name: string };

type ProductInput = {
  id: string;
  name: string;
  slug: string;
  sku: string;
  shortDescription: string;
  description: string;
  price: string;
  compareAtPrice: string;
  stock: number;
  lowStockThreshold: number;
  productType: string;
  status: string;
  categoryId: string;
  imageUrls: string;
  deliveryInstructions: string;
  isFeatured: boolean;
};

export function ProductForm({
  product,
  categories,
}: {
  product?: ProductInput;
  categories: Category[];
}) {
  const [state, action, pending] = useActionState<AdminActionState, FormData>(
    saveProductAction,
    undefined,
  );
  const [imageText, setImageText] = useState(product?.imageUrls || "");
  const previews = imageText
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 6);

  return (
    <form action={action} className="mt-7 grid gap-5 xl:grid-cols-[1.35fr_0.65fr]">
      {product ? <input type="hidden" name="id" value={product.id} /> : null}

      <div className="space-y-5">
        {state?.error ? (
          <p className="rounded-lg border border-red-400/20 bg-red-400/[0.06] px-4 py-3 text-xs leading-relaxed text-red-200">
            {state.error}
          </p>
        ) : null}

        <section className="rounded-xl border border-white/10 bg-ink-soft p-5">
          <h2 className="text-xs font-semibold tracking-[0.1em] uppercase">Informações</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="name" className="mb-2 block text-[11px] text-smoke">Nome do produto</label>
              <input id="name" name="name" required defaultValue={product?.name} className="field h-11" maxLength={140} />
            </div>
            <div>
              <label htmlFor="sku" className="mb-2 block text-[11px] text-smoke">SKU (código interno)</label>
              <input id="sku" name="sku" required defaultValue={product?.sku} className="field h-11 uppercase" maxLength={60} />
            </div>
            <div>
              <label htmlFor="slug" className="mb-2 block text-[11px] text-smoke">Endereço (opcional)</label>
              <input id="slug" name="slug" defaultValue={product?.slug} className="field h-11" placeholder="gerado pelo nome" maxLength={160} />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="shortDescription" className="mb-2 block text-[11px] text-smoke">Frase curta (aparece nos cards)</label>
              <input id="shortDescription" name="shortDescription" defaultValue={product?.shortDescription} className="field h-11" maxLength={220} />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="description" className="mb-2 block text-[11px] text-smoke">Descrição completa</label>
              <textarea id="description" name="description" required rows={5} defaultValue={product?.description} className="field resize-none" />
            </div>
          </div>
        </section>

        <section className="rounded-xl border border-white/10 bg-ink-soft p-5">
          <h2 className="text-xs font-semibold tracking-[0.1em] uppercase">Preço e estoque</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="price" className="mb-2 block text-[11px] text-smoke">Preço de venda (R$)</label>
              <input id="price" name="price" required defaultValue={product?.price} inputMode="decimal" className="field h-11" placeholder="129,90" />
            </div>
            <div>
              <label htmlFor="compareAtPrice" className="mb-2 block text-[11px] text-smoke">Preço comparativo (opcional)</label>
              <input id="compareAtPrice" name="compareAtPrice" defaultValue={product?.compareAtPrice} inputMode="decimal" className="field h-11" placeholder="159,90" />
            </div>
            <div>
              <label htmlFor="stock" className="mb-2 block text-[11px] text-smoke">Estoque atual</label>
              <input id="stock" name="stock" type="number" min={0} required defaultValue={product?.stock ?? 0} className="field h-11" />
            </div>
            <div>
              <label htmlFor="lowStockThreshold" className="mb-2 block text-[11px] text-smoke">Alerta de estoque baixo</label>
              <input id="lowStockThreshold" name="lowStockThreshold" type="number" min={0} defaultValue={product?.lowStockThreshold ?? 5} className="field h-11" />
            </div>
          </div>
          <p className="mt-3 text-[10px] leading-relaxed text-smoke/70">
            Alterações de estoque aqui são registradas no histórico. Para movimentações
            do dia a dia, use a página <Link href="/admin/estoque" className="text-bone underline underline-offset-2">Estoque</Link>.
          </p>
        </section>

        <section className="rounded-xl border border-white/10 bg-ink-soft p-5">
          <h2 className="text-xs font-semibold tracking-[0.1em] uppercase">Imagens</h2>
          <p className="mt-1 text-[10px] text-smoke/70">
            Uma imagem por linha (até 6). Use caminhos como /images/products/arquivo.jpg ou URLs https.
          </p>
          <textarea
            id="imageUrls"
            name="imageUrls"
            rows={4}
            required
            value={imageText}
            onChange={(event) => setImageText(event.target.value)}
            className="field mt-3 resize-none font-mono text-xs"
            placeholder={"/images/products/produto.jpg\nhttps://exemplo.com/foto.jpg"}
          />
          {previews.length > 0 ? (
            <div className="mt-3 flex flex-wrap gap-2">
              {previews.map((url) => (
                <div key={url} className="relative size-16 overflow-hidden rounded-md border border-white/10 bg-ink-raised">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={url} alt="Prévia" className="size-full object-cover" />
                </div>
              ))}
            </div>
          ) : null}
        </section>

        <section className="rounded-xl border border-white/10 bg-ink-soft p-5">
          <h2 className="text-xs font-semibold tracking-[0.1em] uppercase">Entrega digital</h2>
          <p className="mt-1 text-[10px] leading-relaxed text-smoke/70">
            Campo privado, visível apenas no painel. Será enviado ao cliente após a
            confirmação do pagamento, via chat e e-mail. Nunca aparece no catálogo.
          </p>
          <textarea
            id="deliveryInstructions"
            name="deliveryInstructions"
            rows={4}
            defaultValue={product?.deliveryInstructions}
            className="field mt-3 resize-none text-xs"
            placeholder="Ex.: Acesse o material neste link privado... / Instruções de instalação..."
          />
        </section>
      </div>

      <aside className="space-y-4 xl:sticky xl:top-6 xl:self-start">
        <section className="rounded-xl border border-white/10 bg-ink-soft p-5">
          <h2 className="text-xs font-semibold tracking-[0.1em] uppercase">Publicação</h2>
          <div className="mt-4 space-y-4">
            <div>
              <label htmlFor="status" className="mb-2 block text-[11px] text-smoke">Status</label>
              <select id="status" name="status" defaultValue={product?.status || "ACTIVE"} className="field h-11 text-xs">
                <option value="ACTIVE">Ativo (visível na loja)</option>
                <option value="DRAFT">Rascunho (oculto)</option>
                <option value="ARCHIVED">Arquivado</option>
              </select>
            </div>
            <div>
              <label htmlFor="productType" className="mb-2 block text-[11px] text-smoke">Tipo</label>
              <select id="productType" name="productType" defaultValue={product?.productType || "PHYSICAL"} className="field h-11 text-xs">
                <option value="PHYSICAL">Físico (envio)</option>
                <option value="DIGITAL">Digital (entrega por chat/e-mail)</option>
              </select>
            </div>
            <div>
              <label htmlFor="categoryId" className="mb-2 block text-[11px] text-smoke">Categoria</label>
              <select id="categoryId" name="categoryId" defaultValue={product?.categoryId || ""} className="field h-11 text-xs">
                <option value="">Sem categoria</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>{category.name}</option>
                ))}
              </select>
            </div>
            <label className="flex cursor-pointer items-center gap-2.5 text-[11px] text-smoke">
              <input type="checkbox" name="isFeatured" defaultChecked={product?.isFeatured} className="size-4 accent-white" />
              Destacar na página inicial
            </label>
          </div>

          <button type="submit" disabled={pending} className="btn-primary mt-6 h-11 w-full">
            {pending ? <Loader2 className="size-4 animate-spin" /> : <><Save className="size-4" /> {product ? "Salvar alterações" : "Criar produto"}</>}
          </button>
          <Link href="/admin/produtos" className="mt-3 flex items-center justify-center gap-1.5 text-[10px] text-smoke transition-colors hover:text-bone">
            <ArrowLeft className="size-3" /> Voltar para produtos
          </Link>
        </section>

        <section className="rounded-xl border border-white/10 bg-ink-soft p-5">
          <h2 className="text-xs font-semibold tracking-[0.1em] uppercase">Boas práticas</h2>
          <ul className="mt-3 space-y-2 text-[10px] leading-relaxed text-smoke">
            <li>• Preços em reais, com vírgula. Ex.: 129,90.</li>
            <li>• O SKU deve ser único para controle de estoque.</li>
            <li>• Produtos digitais não devem ter estoque limitado.</li>
            <li>• Não use imagens de terceiros sem autorização.</li>
          </ul>
        </section>
      </aside>
    </form>
  );
}
