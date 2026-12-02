import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { jsonError, jsonOk } from "@/lib/api";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const admin = await requireAdmin();
  if (!admin) return jsonError("Não autenticado.", 401);

  const { id } = await context.params;
  const conversation = await prisma.conversation.findUnique({
    where: { id },
    select: { customerId: true },
  });
  if (!conversation) return jsonError("Conversa não encontrada.", 404);

  const orders = await prisma.order.findMany({
    where: { userId: conversation.customerId },
    orderBy: { createdAt: "desc" },
    take: 8,
    select: {
      id: true,
      number: true,
      status: true,
      paymentStatus: true,
      totalCents: true,
      createdAt: true,
      items: {
        select: {
          quantity: true,
          productName: true,
          //
        },
      },
    },
  });

  return jsonOk({
    orders: orders.map((order) => ({
      id: order.id,
      number: order.number,
      status: order.status,
      paymentStatus: order.paymentStatus,
      totalCents: order.totalCents,
      createdAt: order.createdAt.toISOString(),
      items: order.items.map((item) => ({
        quantity: item.quantity,
        productName: item.productName,
        // Loja digital-only: tipo sempre é DIGITAL
      kind: "digital",
      })),
    })),
  });
}
