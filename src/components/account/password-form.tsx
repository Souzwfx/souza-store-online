"use client";

import { useActionState } from "react";
import { Loader2 } from "lucide-react";
import { changePasswordAction, type AccountState } from "@/app/actions/account";

export function PasswordForm() {
  const [state, action, pending] = useActionState<AccountState, FormData>(
    changePasswordAction,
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
        <label htmlFor="currentPassword" className="mb-2 block text-[11px] text-smoke">Senha atual</label>
        <input id="currentPassword" name="currentPassword" type="password" autoComplete="current-password" required className="field h-11" />
        {state?.fieldErrors?.currentPassword ? <p className="mt-1 text-[10px] text-red-300">{state.fieldErrors.currentPassword[0]}</p> : null}
      </div>

      <div>
        <label htmlFor="newPassword" className="mb-2 block text-[11px] text-smoke">Nova senha</label>
        <input id="newPassword" name="newPassword" type="password" autoComplete="new-password" required minLength={8} className="field h-11" />
        {state?.fieldErrors?.newPassword ? (
          <div className="mt-1 space-y-0.5 text-[10px] text-red-300">
            {state.fieldErrors.newPassword.map((error) => <p key={error}>{error}</p>)}
          </div>
        ) : <p className="mt-1 text-[10px] text-smoke/70">Mínimo de 8 caracteres, com letra e número.</p>}
      </div>

      <button type="submit" disabled={pending} className="btn-ghost h-11">
        {pending ? <Loader2 className="size-4 animate-spin" /> : "Alterar senha"}
      </button>
    </form>
  );
}
