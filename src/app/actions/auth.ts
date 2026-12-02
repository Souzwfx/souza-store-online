"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import {
  createSession,
  destroySession,
  getCurrentUser,
} from "@/lib/auth";
import { checkRateLimit, clearRateLimit } from "@/lib/rate-limit";
import { loginSchema, registerSchema } from "@/lib/validation";
import { safeRedirectPath } from "@/lib/utils";

export type AuthState = { error?: string; fieldErrors?: Record<string, string[]> } | undefined;

const DUMMY_HASH = "$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj6QJw/4Z3nK";

async function requestIp() {
  const store = await headers();
  return store.get("x-forwarded-for")?.split(",")[0]?.trim() || store.get("x-real-ip") || "local";
}

export async function loginAction(_state: AuthState, formData: FormData): Promise<AuthState> {
  const next = safeRedirectPath(formData.get("next"), "/conta");
  const ip = await requestIp();
  const rate = checkRateLimit(`login:${ip}`, 8, 10 * 60 * 1000);

  if (!rate.allowed) {
    return { error: "Muitas tentativas. Aguarde alguns minutos e tente novamente." };
  }

  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }

  const user = await prisma.user.findUnique({
    where: { email: parsed.data.email },
    select: { id: true, passwordHash: true, role: true },
  });

  const passwordMatches = await bcrypt.compare(
    parsed.data.password,
    user?.passwordHash || DUMMY_HASH,
  );

  if (!user || !passwordMatches) {
    return { error: "E-mail ou senha inválidos." };
  }

  clearRateLimit(`login:${ip}`);
  await createSession(user.id);

  if (next === "/conta" && user.role === "ADMIN") redirect("/admin");
  redirect(next);
}

export async function registerAction(_state: AuthState, formData: FormData): Promise<AuthState> {
  const ip = await requestIp();
  const rate = checkRateLimit(`register:${ip}`, 4, 60 * 60 * 1000);

  if (!rate.allowed) {
    return { error: "Muitas contas criadas a partir deste acesso. Tente novamente mais tarde." };
  }

  const parsed = registerSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
    acceptTerms: formData.get("acceptTerms"),
  });

  if (!parsed.success) {
    const fieldErrors = parsed.error.flatten().fieldErrors;
    return {
      error: "Revise os campos destacados.",
      fieldErrors: fieldErrors as Record<string, string[]>,
    };
  }

  const existing = await prisma.user.findUnique({
    where: { email: parsed.data.email },
    select: { id: true },
  });

  if (existing) {
    return { fieldErrors: { email: ["Já existe uma conta com este e-mail."] } };
  }

  const passwordHash = await bcrypt.hash(parsed.data.password, 12);
  const user = await prisma.user.create({
    data: {
      name: parsed.data.name,
      email: parsed.data.email,
      passwordHash,
      role: "CUSTOMER",
      notifications: {
        create: {
          type: "WELCOME",
          title: "Bem-vindo à Souza Store",
          message: "Sua conta está pronta. Se precisar, fale com a loja pelo chat.",
          link: "/conta/conversas",
        },
      },
    },
  });

  await createSession(user.id);
  redirect("/conta");
}

export async function logoutAction() {
  await destroySession();
  redirect("/");
}

export async function requireVerifiedEmailForSensitiveAction() {
  const user = await getCurrentUser();
  return Boolean(user?.emailVerifiedAt);
}
