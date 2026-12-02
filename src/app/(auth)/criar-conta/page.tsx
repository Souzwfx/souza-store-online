import { redirect } from "next/navigation";
import { RegisterForm } from "@/components/auth/register-form";
import { getCurrentUser } from "@/lib/auth";

export const metadata = { title: "Criar conta" };

export default async function RegisterPage() {
  const user = await getCurrentUser();
  if (user) redirect(user.role === "ADMIN" ? "/admin" : "/conta");

  return (
    <>
      <p className="eyebrow">Primeira vez por aqui?</p>
      <h1 className="mt-4 text-4xl font-medium tracking-[-0.045em]">Crie sua conta.</h1>
      <p className="mt-3 text-sm leading-relaxed text-smoke">
        Seu histórico de compras e conversas fica guardado com segurança.
      </p>
      <RegisterForm />
    </>
  );
}
