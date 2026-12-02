import { readFile } from "node:fs/promises";
import path from "node:path";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { jsonError } from "@/lib/api";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser();
  if (!user) return jsonError("Não autenticado.", 401);

  const { id } = await context.params;
  const attachment = await prisma.attachment.findUnique({
    where: { id },
    select: {
      id: true,
      uploaderId: true,
      fileName: true,
      mimeType: true,
      storageKey: true,
    },
  });

  if (!attachment) return jsonError("Arquivo não encontrado.", 404);

  let allowed = user.role === "ADMIN" || attachment.uploaderId === user.id;

  if (!allowed) {
    const message = await prisma.message.findFirst({
      where: {
        attachmentId: attachment.id,
        conversation: { customerId: user.id },
      },
      select: { id: true },
    });
    allowed = Boolean(message);
  }

  if (!allowed) return jsonError("Acesso negado.", 403);

  const absolutePath = path.join(process.cwd(), "storage", attachment.storageKey);

  try {
    const data = await readFile(absolutePath);
    const isImage = attachment.mimeType.startsWith("image/");
    const safeName = attachment.fileName.replace(/["\r\n]/g, "_");

    return new Response(new Uint8Array(data), {
      headers: {
        "Content-Type": attachment.mimeType,
        "Content-Disposition": `${isImage ? "inline" : "attachment"}; filename="${safeName}"`,
        "Content-Length": String(data.byteLength),
        "Cache-Control": "private, max-age=3600",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return jsonError("Arquivo indisponível no servidor.", 404);
  }
}
