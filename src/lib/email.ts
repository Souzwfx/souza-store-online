import "server-only";
import nodemailer from "nodemailer";
import { prisma } from "@/lib/prisma";

const CONFIGURATION_ERROR =
  "SMTP não configurado. Preencha SMTP_HOST, SMTP_USER e SMTP_PASSWORD no arquivo .env e reinicie o servidor.";

export function isEmailConfigured() {
  return Boolean(
    process.env.SMTP_HOST &&
      process.env.SMTP_USER &&
      process.env.SMTP_PASSWORD &&
      process.env.SMTP_FROM,
  );
}

type SendEmailInput = {
  to: string;
  subject: string;
  html: string;
  text?: string;
  template: string;
  orderId?: string | null;
  userId?: string | null;
};

export type SendEmailResult =
  | { ok: true; id: string }
  | { ok: false; id: string; error: string };

export async function sendEmail(input: SendEmailInput): Promise<SendEmailResult> {
  const log = await prisma.emailLog.create({
    data: {
      recipient: input.to,
      subject: input.subject,
      template: input.template,
      status: "PENDING",
      orderId: input.orderId || null,
      userId: input.userId || null,
    },
  });

  if (!isEmailConfigured()) {
    await prisma.emailLog.update({
      where: { id: log.id },
      data: { status: "FAILED", error: CONFIGURATION_ERROR },
    });
    return { ok: false, id: log.id, error: CONFIGURATION_ERROR };
  }

  try {
    const port = Number(process.env.SMTP_PORT || 587);
    const transport = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure: port === 465,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASSWORD,
      },
    });

    const info = await transport.sendMail({
      from: process.env.SMTP_FROM,
      to: input.to,
      subject: input.subject,
      html: input.html,
      text: input.text,
    });

    await prisma.emailLog.update({
      where: { id: log.id },
      data: { status: "SENT", providerMessageId: info.messageId || null, error: null },
    });

    return { ok: true, id: log.id };
  } catch (error) {
    const message = error instanceof Error ? error.message.slice(0, 500) : "Falha desconhecida no envio.";
    await prisma.emailLog.update({
      where: { id: log.id },
      data: { status: "FAILED", error: message },
    });
    return { ok: false, id: log.id, error: message };
  }
}

export { CONFIGURATION_ERROR };
