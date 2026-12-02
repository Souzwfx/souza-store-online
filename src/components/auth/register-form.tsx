"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { registerAction, type AuthState } from "@/app/actions/auth";

export function RegisterForm() {
  const [state, action, pending] = useActionState<AuthState, FormData>(registerAction, undefined);
  const [showPassword, setShowPassword] = useState(false);

  return (
    <form action={action} className="mt-7 space-y-4">
      {state?.error ? (
        <p className="rounded-md border border-red-400/20 bg-red-400/[0.07] px-3 py-2.5 text-xs leading-relaxed text-red-200">
          {state.error}
        </p>
      ) : null}

      <div>
        <label htmlFor="name" className="mb-2 block text-[11px] font-semibold tracking-[0.06em] text-bone-soft">
          Nome completo
        </label>
        <input
          id="name"
          name="name"
          autoComplete="name"
          required
          className="field h-12"
          placeholder="Como devemos te chamar?"
        />
        {state?.fieldErrors?.name ? (
          <p className="mt-1.5 text-[11px] text-red-300">{state.fieldErrors.name[0]}</p>
        ) : null}
      </div>

      <div>
        <label htmlFor="email" className="mb-2 block text-[11px] font-semibold tracking-[0.06em] text-bone-soft">
          E-mail
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          className="field h-12"
          placeholder="voce@email.com"
        />
        {state?.fieldErrors?.email ? (
          <p className="mt-1.5 text-[11px] text-red-300">{state.fieldErrors.email[0]}</p>
        ) : null}
      </div>

      <div>
        <label htmlFor="password" className="mb-2 block text-[11px] font-semibold tracking-[0.06em] text-bone-soft">
          Criar senha
        </label>
        <div className="relative">
          <input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            required
            minLength={8}
            className="field h-12 pr-12"
            placeholder="Mínimo de 8 caracteres"
          />
          <button
            type="button"
            onClick={() => setShowPassword((value) => !value)}
            aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
            className="absolute top-0 right-0 flex size-12 items-center justify-center text-smoke transition-colors hover:text-bone"
          >
            {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        </div>
        {state?.fieldErrors?.password ? (
          <div className="mt-1.5 space-y-0.5 text-[11px] text-red-300">
            {state.fieldErrors.password.map((error) => <p key={error}>{error}</p>)}
          </div>
        ) : (
          <p className="mt-1.5 text-[10px] text-smoke/70">Use letras e números. Sua senha é armazenada com criptografia.</p>
        )}
      </div>

      <label className="flex cursor-pointer items-start gap-2.5 pt-1 text-[11px] leading-relaxed text-smoke">
        <input
          type="checkbox"
          name="acceptTerms"
          required
          className="mt-0.5 size-4 shrink-0 accent-white"
        />
        <span>
          Li e aceito os{" "}
          <Link href="/termos" className="text-bone underline decoration-white/30 underline-offset-2">
            Termos de uso
          </Link>{" "}
          e a{" "}
          <Link href="/privacidade" className="text-bone underline decoration-white/30 underline-offset-2">
            Política de privacidade
          </Link>.
        </span>
      </label>
      {state?.fieldErrors?.acceptTerms ? (
        <p className="text-[11px] text-red-300">{state.fieldErrors.acceptTerms[0]}</p>
      ) : null}

      <button type="submit" disabled={pending} className="btn-primary h-12 w-full">
        {pending ? <Loader2 className="size-4 animate-spin" /> : "Criar minha conta"}
      </button>

      <p className="pt-2 text-center text-xs text-smoke">
        Já tem uma conta?{" "}
        <Link href="/entrar" className="font-medium text-bone underline decoration-white/30 underline-offset-4 hover:decoration-white">
          Entrar
        </Link>
      </p>
    </form>
  );
}
