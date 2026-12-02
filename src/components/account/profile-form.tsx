"use client";

import { useActionState } from "react";
import { Loader2 } from "lucide-react";
import { updateProfileAction, type AccountState } from "@/app/actions/account";

export function ProfileForm({ name, phone }: { name: string; phone: string }) {
  const [state, action, pending] = useActionState<AccountState, FormData>(
    updateProfileAction,
    undefined,
  );

  return (
    <form action={action} className="mt-5 space-y-4">
      {state?.error ? <p className="text-xs text-red-300">{state.error}</p> : null}
      {state?.success ? (
        <p className="rounded-md border border-emerald-300/20 bg-emerald-300/[0.05] px-3 py-2 text-xs text-emerald-200">
          {state.success}
        </p>
      ) : null}

      <div>
        <label htmlFor="name" className="mb-2 block text-[11px] text-smoke">Nome completo</label>
        <input id="name" name="name" defaultValue={name} required className="field h-11" />
        {state?.fieldErrors?.name ? <p className="mt-1 text-[10px] text-red-300">{state.fieldErrors.name[0]}</p> : null}
      </div>
      <div>
        <label htmlFor="phone" className="mb-2 block text-[11px] text-smoke">Telefone / WhatsApp</label>
        <input id="phone" name="phone" defaultValue={phone} inputMode="tel" className="field h-11" placeholder="(11) 99999-9999" />
      </div>

      <button type="submit" disabled={pending} className="btn-primary h-11">
        {pending ? <Loader2 className="size-4 animate-spin" /> : "Salvar alterações"}
      </button>
    </form>
  );
}
