"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { loginAction, type AuthState } from "@/app/actions/auth";

export function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState<AuthState, FormData>(loginAction, undefined);
  const [showPassword, setShowPassword] = useState(false);

  return (
    <form action={action} className="mt-8 space-y-4">
      <input type="hidden" name="next" value={next} />

      {state?.error ? (
        <p className="rounded-md border border-red-400/20 bg-red-400/[0.07] px-3 py-2.5 text-xs leading-relaxed text-red-200">
          {state.error}
        </p>
      ) : null}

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
        <div className="mb-2 flex items-center justify-between">
          <label htmlFor="password" className="block text-[11px] font-semibold tracking-[0.06em] text-bone-soft">
            Senha
          </label>
          <Link href="/recuperar-senha" className="text-[10px] text-smoke transition-colors hover:text-bone">
            Esqueci minha senha
          </Link>
        </div>
        <div className="relative">
          <input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            required
            className="field h-12 pr-12"
            placeholder="Sua senha"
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
          <p className="mt-1.5 text-[11px] text-red-300">{state.fieldErrors.password[0]}</p>
        ) : null}
      </div>

      <button type="submit" disabled={pending} className="btn-primary h-12 w-full">
        {pending ? <Loader2 className="size-4 animate-spin" /> : "Entrar na conta"}
      </button>

      <p className="pt-3 text-center text-xs text-smoke">
        Ainda não tem uma conta?{" "}
        <Link href="/criar-conta" className="font-medium text-bone underline decoration-white/30 underline-offset-4 hover:decoration-white">
          Criar agora
        </Link>
      </p>
    </form>
  );
}
