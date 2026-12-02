import { BadgeCheck, Mail, ShieldAlert } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";
import { ProfileForm } from "@/components/account/profile-form";
import { PasswordForm } from "@/components/account/password-form";

export const metadata = { title: "Dados da conta" };

export default async function AccountDataPage() {
  const session = await requireUser("/conta/dados");
  const user = await prisma.user.findUniqueOrThrow({
    where: { id: session.id },
    select: { name: true, email: true, phone: true, createdAt: true, emailVerifiedAt: true },
  });

  return (
    <div>
      <p className="eyebrow">Segurança e perfil</p>
      <h1 className="mt-3 text-4xl font-medium tracking-[-0.045em]">Dados da conta</h1>
      <p className="mt-3 text-sm text-smoke">Mantenha seus dados de contato atualizados.</p>

      <div className="mt-8 grid gap-4 md:grid-cols-2">
        <section className="rounded-lg border border-white/10 bg-ink-soft p-6">
          <h2 className="font-display text-2xl italic">Perfil</h2>
          <ProfileForm name={user.name} phone={user.phone || ""} />
        </section>

        <section className="rounded-lg border border-white/10 bg-ink-soft p-6">
          <h2 className="font-display text-2xl italic">E-mail</h2>
          <div className="mt-5 flex items-start gap-3 rounded-md border border-white/10 bg-white/[0.02] p-3">
            <Mail className="mt-0.5 size-4 text-smoke" />
            <div className="min-w-0">
              <p className="truncate text-xs font-medium">{user.email}</p>
              {user.emailVerifiedAt ? (
                <p className="mt-1 flex items-center gap-1 text-[10px] text-emerald-300">
                  <BadgeCheck className="size-3" /> Verificado em {formatDate(user.emailVerifiedAt)}
                </p>
              ) : (
                <p className="mt-1 flex items-center gap-1 text-[10px] text-amber-200">
                  <ShieldAlert className="size-3" /> Verificação pendente
                </p>
              )}
            </div>
          </div>
          <p className="mt-3 text-[10px] leading-relaxed text-smoke/70">
            Este é o e-mail usado para entregas digitais e avisos do pedido. A troca
            de e-mail exige confirmação por segurança.
          </p>
          <p className="mt-4 text-[10px] text-smoke">Conta criada em {formatDate(user.createdAt)}.</p>
        </section>

        <section className="rounded-lg border border-white/10 bg-ink-soft p-6 md:col-span-2">
          <h2 className="font-display text-2xl italic">Senha</h2>
          <p className="mt-1 text-xs text-smoke">Sua senha é armazenada com hash, nunca em texto puro.</p>
          <PasswordForm />
        </section>
      </div>
    </div>
  );
}
