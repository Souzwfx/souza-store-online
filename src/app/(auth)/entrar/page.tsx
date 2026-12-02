import { redirect } from "next/navigation";
import { LoginForm } from "@/components/auth/login-form";
import { getCurrentUser } from "@/lib/auth";
import { safeRedirectPath } from "@/lib/utils";

export const metadata = { title: "Entrar" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const user = await getCurrentUser();
  if (user) redirect(user.role === "ADMIN" ? "/admin" : "/conta");

  const params = await searchParams;
  const next = safeRedirectPath(params.next, "/conta");

  return (
    <>
      <p className="eyebrow">Bem-vindo de volta</p>
      <h1 className="mt-4 text-4xl font-medium tracking-[-0.045em]">Entre na sua conta.</h1>
      <p className="mt-3 text-sm leading-relaxed text-smoke">
        Acesse seus pedidos e continue suas conversas.
      </p>
      <LoginForm next={next} />
    </>
  );
}
