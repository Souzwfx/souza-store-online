"use server";

import { revalidatePath } from "next/cache";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { passwordSchema } from "@/lib/validation";

export type AccountState =
  | { error?: string; success?: string; fieldErrors?: Record<string, string[]> }
  | undefined;

const profileSchema = z.object({
  name: z.string().trim().min(2, "Informe seu nome completo.").max(80),
  phone: z.string().trim().max(30).optional(),
});

export async function updateProfileAction(
  _state: AccountState,
  formData: FormData,
): Promise<AccountState> {
  const user = await getCurrentUser();
  if (!user) return { error: "Sua sessão expirou. Entre novamente." };

  const parsed = profileSchema.safeParse({
    name: formData.get("name"),
    phone: formData.get("phone") || undefined,
  });

  if (!parsed.success) {
    return {
      error: "Revise os dados.",
      fieldErrors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { name: parsed.data.name, phone: parsed.data.phone || null },
  });

  revalidatePath("/conta");
  revalidatePath("/conta/dados");
  return { success: "Dados atualizados com sucesso." };
}

export async function changePasswordAction(
  _state: AccountState,
  formData: FormData,
): Promise<AccountState> {
  const user = await getCurrentUser();
  if (!user) return { error: "Sua sessão expirou. Entre novamente." };

  const currentPassword = String(formData.get("currentPassword") || "");
  const newPassword = formData.get("newPassword");

  const parsed = passwordSchema.safeParse(newPassword);
  if (!parsed.success) {
    return {
      fieldErrors: { newPassword: parsed.error.issues.map((issue) => issue.message) },
      error: "A nova senha não atende aos requisitos.",
    };
  }

  const record = await prisma.user.findUnique({
    where: { id: user.id },
    select: { passwordHash: true },
  });
  if (!record) return { error: "Conta não encontrada." };

  const matches = await bcrypt.compare(currentPassword, record.passwordHash);
  if (!matches) {
    return { fieldErrors: { currentPassword: ["Senha atual incorreta."] } };
  }

  if (currentPassword === parsed.data) {
    return { fieldErrors: { newPassword: ["Escolha uma senha diferente da atual."] } };
  }

  const passwordHash = await bcrypt.hash(parsed.data, 12);
  await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash },
  });

  await prisma.notification.create({
    data: {
      userId: user.id,
      type: "SECURITY",
      title: "Senha alterada",
      message: "A senha da sua conta foi atualizada.",
      link: "/conta/dados",
    },
  });

  return { success: "Senha alterada com sucesso." };
}
