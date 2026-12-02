import { AlertTriangle, CheckCircle2, Mail } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getStoreSettings } from "@/lib/store-settings";
import { isEmailConfigured } from "@/lib/email";
import { formatDateTime } from "@/lib/utils";
import { SettingsForm, TestEmailForm } from "@/components/admin/settings-form";

export const metadata = { title: "Configurações" };

const EMAIL_STATUS: Record<string, string> = {
  PENDING: "Pendente",
  SENT: "Enviado",
  FAILED: "Falhou",
};

export default async function AdminSettingsPage() {
  const admin = await requireAdmin();
  const [settings, logs] = await Promise.all([
    getStoreSettings(),
    prisma.emailLog.findMany({ orderBy: { createdAt: "desc" }, take: 8 }),
  ]);

  const smtpReady = isEmailConfigured();

  return (
    <div className="max-w-5xl">
      <div className="mb-6">
        <p className="eyebrow">Sistema</p>
        <h1 className="mt-2 text-3xl font-medium tracking-[-0.04em] text-bone">Configurações</h1>
        <p className="mt-2 text-sm text-smoke">
          Dados públicos da loja, frete e status do envio de e-mails.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <SettingsForm settings={settings} />

        <div className="space-y-6">
          <section className="rounded-xl border border-white/10 bg-graphite/45 p-5">
            <div className="flex items-center gap-2">
              <Mail className="size-4 text-smoke" />
              <h2 className="text-xs font-semibold uppercase tracking-[0.1em]">E-mail (SMTP)</h2>
            </div>

            <div
              className={`mt-4 flex items-start gap-2 rounded-md border px-3 py-2 text-[11px] leading-relaxed ${
                smtpReady
                  ? "border-emerald-300/20 bg-emerald-300/[0.05] text-emerald-200"
                  : "border-amber-300/25 bg-amber-300/[0.06] text-amber-200"
              }`}
            >
              {smtpReady ? (
                <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
              ) : (
                <AlertTriangle className="mt-0.5 size-4 shrink-0" />
              )}
              <span>
                {smtpReady
                  ? "SMTP configurado. Os e-mails de pedido e entrega serão enviados de verdade."
                  : "SMTP não configurado. Nenhum e-mail será enviado até preencher SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD e SMTP_FROM no arquivo .env e reiniciar o servidor."}
              </span>
            </div>

            <div className="mt-4">
              <p className="text-[11px] text-smoke">
                Enviaremos um e-mail de teste para confirmar que as credenciais funcionam.
                Use um endereço que você possa abrir.
              </p>
              <TestEmailForm defaultEmail={admin.email} />
            </div>
          </section>

          <section className="rounded-xl border border-white/10 bg-graphite/45 p-5">
            <h2 className="text-xs font-semibold uppercase tracking-[0.1em]">Últimos e-mails</h2>
            <div className="mt-4 space-y-2">
              {logs.length === 0 ? (
                <p className="text-[11px] text-smoke">Nenhum e-mail registrado ainda.</p>
              ) : (
                logs.map((log) => (
                  <div key={log.id} className="rounded-md border border-white/8 bg-carbon/35 p-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-[11px] text-bone">{log.recipient}</p>
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.08em] ${
                          log.status === "SENT"
                            ? "bg-emerald-300/12 text-emerald-200"
                            : log.status === "FAILED"
                              ? "bg-red-400/12 text-red-200"
                              : "bg-white/8 text-smoke"
                        }`}
                      >
                        {EMAIL_STATUS[log.status] || log.status}
                      </span>
                    </div>
                    <p className="mt-1 truncate text-[10px] text-smoke">{log.subject}</p>
                    <p className="mt-1 text-[10px] text-smoke/80">{formatDateTime(log.createdAt)}</p>
                    {log.error ? (
                      <p className="mt-1 line-clamp-2 text-[10px] text-red-200/80">{log.error}</p>
                    ) : null}
                  </div>
                ))
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
