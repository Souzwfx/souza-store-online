"use server";

import { randomBytes } from "node:crypto";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { checkoutSchema } from "@/lib/validation";
import { getStoreSettings } from "@/lib/store-settings";
import { formatBRL } from "@/lib/utils";

class CheckoutError extends Error {}

export type CheckoutState =
  | { error?: string; success?: boolean; orderNumber?: string; totalCents?: number }
  | undefined;

export async function placeOrderAction(
  _state: CheckoutState,
  formData: FormData,
): Promise<CheckoutState> {
  const user = await getCurrentUser();
  if (!user) return { error: "Sua sessão expirou. Entre novamente para finalizar." };

  let itemsRaw: unknown;
  try {
    itemsRaw = JSON.parse(String(formData.get("items") || "[]"));
  } catch {
    return { error: "Não foi possível ler os itens do carrinho." };
  }

  const parsed = checkoutSchema.safeParse({
    items: itemsRaw,
    paymentMethod: formData.get("paymentMethod"),
    customerName: formData.get("customerName"),
    customerEmail: user.email,
    notes: formData.get("notes") || undefined,
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message || "Revise os dados do pedido.",
    };
  }

  const input = parsed.data;

  // Consolida itens repetidos e limita a quantidade.
  const quantities = new Map<string, number>();
  for (const item of input.items) {
    const next = (quantities.get(item.productId) || 0) + item.quantity;
    if (next > 20) return { error: "Quantidade máxima de 20 unidades por produto." };
    quantities.set(item.productId, next);
  }

  const products = await prisma.product.findMany({
    where: {
      id: { in: [...quantities.keys()] },
      status: "ACTIVE",
    },
    select: {
      id: true,
      name: true,
      sku: true,
      priceCents: true,
      stock: true,
      productType: true,
      images: {
        select: { url: true },
        orderBy: { sortOrder: "asc" },
        take: 1,
      },
    },
  });

  if (products.length !== quantities.size) {
    return { error: "Um dos produtos não está mais disponível. Atualize o carrinho." };
  }

  const productMap = new Map(products.map((product) => [product.id, product]));
  const orderItems = [...quantities.entries()].map(([productId, quantity]) => {
    const product = productMap.get(productId);
    if (!product) throw new CheckoutError("Produto inválido.");
    return {
      product,
      quantity,
      totalCents: product.priceCents * quantity,
    };
  });

  for (const item of orderItems) {
    if (item.product.stock < item.quantity) {
      return {
        error: `Estoque insuficiente para "${item.product.name}". Disponível: ${item.product.stock}.`,
      };
    }
  }

  const settings = await getStoreSettings();
  const subtotalCents = orderItems.reduce((sum, item) => sum + item.totalCents, 0);
  // Loja digital: frete sempre zero.
  const shippingCents = 0;

  const totalCents = subtotalCents + shippingCents;
  const orderNumber = `SS-${new Date().getFullYear()}-${randomBytes(3).toString("hex").toUpperCase()}`;

  try {
    const order = await prisma.$transaction(async (tx) => {
      const created = await tx.order.create({
        data: {
          number: orderNumber,
          userId: user.id,
          status: "PENDING",
          paymentStatus: "PENDING",
          paymentMethod: input.paymentMethod,
          subtotalCents,
          shippingCents: 0,
          discountCents: 0,
          totalCents,
          customerName: input.customerName,
          customerEmail: user.email,
          customerPhone: input.customerPhone,
          notes: input.notes,
          items: {
            create: orderItems.map(({ product, quantity, totalCents: itemTotal }) => ({
              productId: product.id,
              productName: product.name,
              productSku: product.sku,
              imageUrl: product.images[0]?.url,
              unitPriceCents: product.priceCents,
              quantity,
              totalCents: itemTotal,
              productType: product.productType,
            })),
          },
          payments: {
            create: {
              provider: "PENDING_INTEGRATION",
              method: input.paymentMethod,
              status: "PENDING",
              amountCents: totalCents,
              externalReference: orderNumber,
              metadata: JSON.stringify({
                note: "Aguardando ativação do provedor de pagamentos.",
              }),
            },
          },
        },
      });

      for (const { product, quantity } of orderItems) {
        const updated = await tx.product.updateMany({
          where: {
            id: product.id,
            status: "ACTIVE",
            stock: { gte: quantity },
          },
          data: { stock: { decrement: quantity } },
        });

        if (updated.count !== 1) {
          throw new CheckoutError(
            `O estoque de "${product.name}" acabou de ser atualizado. Revise seu carrinho.`,
          );
        }

        await tx.stockMovement.create({
          data: {
            productId: product.id,
            delta: -quantity,
            reason: "SALE",
            note: `Pedido ${orderNumber}`,
          },
        });
      }

      await tx.notification.create({
        data: {
          userId: user.id,
          type: "ORDER",
          title: `Pedido ${orderNumber} criado`,
          message: `Seu pedido de ${formatBRL(totalCents)} foi registrado e aguarda a confirmação do pagamento.`,
          link: `/conta/pedidos/${orderNumber}`,
        },
      });

      return created;
    });

    return {
      success: true,
      orderNumber: order.number,
      totalCents: order.totalCents,
    };
  } catch (error) {
    if (error instanceof CheckoutError) {
      return { error: error.message };
    }
    console.error("Falha ao criar pedido", error);
    return {
      error: "Não foi possível concluir o pedido agora. Nenhum valor foi cobrado.",
    };
  }
}