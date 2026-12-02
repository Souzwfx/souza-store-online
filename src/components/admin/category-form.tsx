"use client";

import { useActionState } from "react";
import { Loader2, Save } from "lucide-react";
import { saveCategoryAction, type AdminActionState } from "@/app/actions/admin";

export function CategoryForm({
  category,
}: {
  category?: { id: string; name: string; description: string; imageUrl: string; isActive: boolean };
}) {
  const [state, action, pending] = useActionState<AdminActionState, FormData>(
    saveCategoryAction,
    undefined,
  );

  return (
    <form action={action} className="rounded-xl border border-white/10 bg-ink-soft p-5">
      {category ? <input type="hidden" name="id" value={category.id} /> : null}
      <h2 className="text-xs font-semibold tracking-[0.1em] uppercase">
        {category ? "Editar categoria" : "Nova categoria"}
      </h2>

      {state?.error ? (
        <p className="mt-3 rounded-md border border-red-400/20 bg-red-400/[0.06] px-3 py-2 text-[11px] text-red-200">
          {state.error}
        </p>
      ) : null}
      {state?.success ? (
        <p className="mt-3 rounded-md border border-emerald-300/20 bg-emerald-300/[0.05] px-3 py-2 text-[11px] text-emerald-200">
          {state.success}
        </p>
      ) : null}

      <div className="mt-4 space-y-3">
        <div>
          <label htmlFor="name" className="mb-1.5 block text-[11px] text-smoke">Nome</label>
          <input id="name" name="name" required defaultValue={category?.name} className="field h-10 text-xs" maxLength={80} />
        </div>
        <div>
          <label htmlFor="description" className="mb-1.5 block text-[11px] text-smoke">Descrição</label>
          <textarea id="description" name="description" rows={2} defaultValue={category?.description} className="field resize-none text-xs" maxLength={300} />
        </div>
        <div>
          <label htmlFor="imageUrl" className="mb-1.5 block text-[11px] text-smoke">Imagem (opcional)</label>
          <input id="imageUrl" name="imageUrl" defaultValue={category?.imageUrl} className="field h-10 text-xs" placeholder="/images/products/..." maxLength={1000} />
        </div>
        <label className="flex cursor-pointer items-center gap-2 text-[11px] text-smoke">
          <input type="checkbox" name="isActive" defaultChecked={category ? category.isActive : true} className="size-4 accent-white" />
          Categoria visível na loja
        </label>
      </div>

      <button type="submit" disabled={pending} className="btn-primary mt-4 h-10 w-full text-[10px]">
        {pending ? <Loader2 className="size-4 animate-spin" /> : <><Save className="size-4" /> {category ? "Salvar" : "Criar categoria"}</>}
      </button>
    </form>
  );
}
