import "server-only";
import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";

export async function logAudit(input: {
  actorId: string;
  action: string;
  entity: string;
  entityId?: string;
  metadata?: Record<string, unknown>;
}) {
  const headerStore = await headers();
  const ip =
    headerStore.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    headerStore.get("x-real-ip") ||
    null;

  await prisma.auditLog
    .create({
      data: {
        actorId: input.actorId,
        action: input.action,
        entity: input.entity,
        entityId: input.entityId || null,
        metadata: input.metadata ? JSON.stringify(input.metadata).slice(0, 4000) : null,
        ip,
      },
    })
    .catch(() => undefined);
}
