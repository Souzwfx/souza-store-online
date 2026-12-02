"use client";

import { useActionState } from "react";
import { Loader2, Save, Send } from "lucide-react";
import {
  saveSettingsAction,
  sendTestEmailAction,
  type AdminActionState,
} from "@/app/actions/admin";

type Settings = {
  storeName: string;
  announcement: string;
  supportEmail: string;
  supportWhatsapp: string;
  instagram: string;
  freeShippingMinCents: number;
  shippingFlatCents: number;
  storeCity: string;
  storeState: string;
  returnPolicy: string;
};

function brlInput(cents: number) {
  return (cents / 100).toFixed(2).replace(".", ",");
}

export function SettingsForm({ settings }: { settings: Settings }) {
  const [state, action, pending] = useActionState<AdminActionState, FormData>(
    saveSettingsAction,
    undefined,
  );

  return (
    <form action={action} className="rounded-xl border border-white/10 bg-graphite/45 p-5">
      <h2 className="text-xs font-semibold uppercase tracking-[0.1em]">Identidade e contato</h2>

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

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <div>
          <label htmlFor="storeName" className="mb-1.5 block text-[11px] text-smoke">Nome da loja</label>
          <input id="storeName" name="storeName" required defaultValue={settings.storeName} className="field h-10 text-xs" maxLength={80} />
        </div>
        <div>
          <label htmlFor="supportEmail" className="mb-1.5 block text-[11px] text-smoke">E-mail de atendimento</label>
          <input id="supportEmail" name="supportEmail" type="email" required defaultValue={settings.supportEmail} className="field h-10 text-xs" maxLength={254} />
        </div>
        <div className="md:col-span-2">
          <label htmlFor="announcement" className="mb-1.5 block text-[11px] text-smoke">Frase de destaque (topo da loja)</label>
          <input id="announcement" name="announcement" defaultValue={settings.announcement} className="field h-10 text-xs" maxLength={160} />
        </div>
        <div>
          <label htmlFor="supportWhatsapp" className="mb-1.5 block text-[11px] text-smoke">WhatsApp (opcional)</label>
          <input id="supportWhatsapp" name="supportWhatsapp" defaultValue={settings.supportWhatsapp} className="field h-10 text-xs" maxLength={30} placeholder="+55 11 99999-9999" />
        </div>
        <div>
          <label htmlFor="instagram" className="mb-1.5 block text-[11px] text-smoke">Instagram (link completo)</label>
          <input id="instagram" name="instagram" defaultValue={settings.instagram} className="field h-10 text-xs" maxLength={300} placeholder="https://instagram.com/..." />
        </div>
        <div>
          <label htmlFor="storeCity" className="mb-1.5 block text-[11px] text-smoke">Cidade</label>
          <input id="storeCity" name="storeCity" defaultValue={settings.storeCity} className="field h-10 text-xs" maxLength={80} />
        </div>
        <div>
          <label htmlFor="storeState" className="mb-1.5 block text-[11px] text-smoke">Estado (UF)</label>
          <input id="storeState" name="storeState" defaultValue={settings.storeState} className="field h-10 text-xs" maxLength={40} />
        </div>
        <div>
          <label htmlFor="shippingFlat" className="mb-1.5 block text-[11px] text-smoke">Frete padrão (R$)</label>
          <input id="shippingFlat" name="shippingFlat" defaultValue={brlInput(settings.shippingFlatCents)} className="field h-10 text-xs" inputMode="decimal" />
        </div>
        <div>
          <label htmlFor="freeShipping" className="mb-1.5 block text-[11px] text-smoke">Frete grátis a partir de (R$)</label>
          <input id="freeShipping" name="freeShipping" defaultValue={brlInput(settings.freeShippingMinCents)} className="field h-10 text-xs" inputMode="decimal" />
        </div>
        <div className="md:col-span-2">
          <label htmlFor="returnPolicy" className="mb-1.5 block text-[11px] text-smoke">Política de trocas e devoluções</label>
          <textarea id="returnPolicy" name="returnPolicy" rows={3} defaultValue={settings.returnPolicy} className="field resize-none text-xs" maxLength={500} />
        </div>
      </div>

      <button type="submit" disabled={pending} className="btn-primary mt-5 h-10 px-5 text-[10px]">
        {pending ? <Loader2 className="size-4 animate-spin" /> : <><Save className="size-4" /> Salvar configurações</>}
      </button>
    </form>
  );
}

export function TestEmailForm({ defaultEmail }: { defaultEmail: string }) {
  const [state, action, pending] = useActionState<AdminActionState, FormData>(
    sendTestEmailAction,
    undefined,
  );

  return (
    <form action={action} className="mt-4">
      {state?.error ? (
        <p className="mb-3 rounded-md border border-red-400/20 bg-red-400/[0.06] px-3 py-2 text-[11px] text-red-200">
          {state.error}
        </p>
      ) : null}
      {state?.success ? (
        <p className="mb-3 rounded-md border border-emerald-300/20 bg-emerald-300/[0.05] px-3 py-2 text-[11px] text-emerald-200">
          {state.success}
        </p>
      ) : null}
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          type="email"
          name="to"
          defaultValue={defaultEmail}
          required
          placeholder="seu@email.com"
          className="field h-10 flex-1 text-xs"
          aria-label="E-mail de teste"
        />
        <button type="submit" disabled={pending} className="btn-secondary h-10 px-4 text-[10px]">
          {pending ? <Loader2 className="size-4 animate-spin" /> : <><Send className="size-3.5" /> Enviar teste</>}
        </button>
      </div>
    </form>
  );
}
