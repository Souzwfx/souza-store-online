import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { assertSameOrigin, getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { jsonError, jsonOk } from "@/lib/api";
import { checkRateLimit } from "@/lib/rate-limit";

const MAX_SIZE = 8 * 1024 * 1024;
const ALLOWED_TYPES = new Map([
  ["image/jpeg", ".jpg"],
  ["image/png", ".png"],
  ["image/webp", ".webp"],
  ["image/gif", ".gif"],
  ["image/avif", ".avif"],
  ["application/pdf", ".pdf"],
  ["application/zip", ".zip"],
  ["text/plain", ".txt"],
  ["application/vnd.openxmlformats-officedocument.wordprocessingml.document", ".docx"],
  ["application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", ".xlsx"],
]);

export async function POST(request: Request) {
  if (!assertSameOrigin(request)) return jsonError("Origem inválida.", 403);

  const user = await getCurrentUser();
  if (!user) return jsonError("Não autenticado.", 401);

  const rate = checkRateLimit(`upload:${user.id}`, 12, 10 * 60 * 1000);
  if (!rate.allowed) return jsonError("Limite de envios atingido. Tente novamente mais tarde.", 429);

  const formData = await request.formData().catch(() => null);
  const file = formData?.get("file");
  if (!(file instanceof File)) return jsonError("Nenhum arquivo enviado.");
  if (file.size <= 0) return jsonError("Arquivo vazio.");
  if (file.size > MAX_SIZE) return jsonError("O arquivo deve ter no máximo 8 MB.");

  const extension = ALLOWED_TYPES.get(file.type);
  if (!extension) {
    return jsonError("Formato não permitido. Envie imagem, PDF, ZIP, DOCX, XLSX ou TXT.");
  }

  const safeName = file.name.replace(/[^\w.\-() ]/g, "_").slice(0, 120) || `arquivo${extension}`;
  const storageKey = `uploads/${randomUUID()}${extension}`;
  const uploadRoot = path.join(process.cwd(), "storage");
  const absolutePath = path.join(uploadRoot, storageKey);

  await mkdir(path.dirname(absolutePath), { recursive: true });
  await writeFile(absolutePath, new Uint8Array(await file.arrayBuffer()));

  const attachment = await prisma.attachment.create({
    data: {
      uploaderId: user.id,
      fileName: safeName,
      mimeType: file.type,
      size: file.size,
      storageKey,
    },
  });

  return jsonOk({
    attachment: {
      id: attachment.id,
      fileName: attachment.fileName,
      mimeType: attachment.mimeType,
      size: attachment.size,
      url: `/api/chat/files/${attachment.id}`,
    },
  });
}
