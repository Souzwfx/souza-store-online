"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, type SessionUser } from "@/lib/auth";
import { categorySchema, productSchema } from "@/lib/validation";
import { parseBRLToCents } from "@/lib/validation";
import { slugify } from "@/lib/utils";
import { logAudit } from "@/lib/audit";
import { sendEmail } from "@/lib/email";
import { digitalDeliveryEmail, orderConfirmationEmail, testEmail } from "@/lib/email-templates";
import { getOrCreateOpenConversation } from "@/lib/chat";
import { createChatMessage } from "@/lib/chat-messages";
import { emitChatEvent } from "@/lib/realtime-server";

export type AdminActionState =
  | {
      error?: string;
      success?: string;
      fieldErrors?: Record<string, string[]>;
    }
  | undefined;

const ORDER_STATUSES = ["PENDING", "PAID", "PROCESSING", "SHIPPED", "COMPLETED", "CANCELLED", "REFUNDED"];

async function requireAdminAction(): Promise<SessionUser | null> {
  const user = await getCurrentUser();
  return user && user.role === "ADMIN" ? user : null;
}

function safePublicUrl(value: string | undefined | null) {
  const raw = value?.trim();
  if (!raw) return null;
  if (raw.startsWith("/")) return raw;
  try {
    const url = new URL(raw);
    if (url.protocol === "https:" || url.protocol === "http:") return raw;
  } catch {
    return null;
  }
  return null;
}

function firstError(error: { issues: Array<{ message: string }> }) {
  return error.issues[0]?.message || "Revise os dados.";
}

export async function saveProductAction(
  _state: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const admin = await requireAdminAction();
  if (!admin) return { error: "Acesso negado." };

  const id = String(formData.get("id") || "").trim();

  const parsed = productSchema.safeParse({
    name: formData.get("name"),
    slug: formData.get("slug") || undefined,
    sku: formData.get("sku"),
    shortDescription: formData.get("shortDescription") || undefined,
    description: formData.get("description"),
    price: formData.get("price"),
    compareAtPrice: formData.get("compareAtPrice") || undefined,
    stock: formData.get("stock"),
    lowStockThreshold: formData.get("lowStockThreshold") || 0,
    // productType é sempre DIGITAL na loja atual; não coletamos do formulário
    status: formData.get("status"),
    categoryId: formData.get("categoryId") || undefined,
    imageUrls: formData.get("imageUrls") || undefined,
    deliveryInstructions: formData.get("deliveryInstructions") || undefined,
    isFeatured: formData.get("isFeatured"),
  });

  if (!parsed.success) {
    return {
      error: firstError(parsed.error),
      fieldErrors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }

  const data = parsed.data;
  const priceCents = parseBRLToCents(data.price);
  if (priceCents === null) return { error: "Informe um preço válido, como 129,90." };

  let compareAtPriceCents: number | null = null;
  if (data.compareAtPrice?.trim()) {
    compareAtPriceCents = parseBRLToCents(data.compareAtPrice);
    if (compareAtPriceCents === null) return { error: "Informe um preço comparativo válido." };
    if (compareAtPriceCents <= priceCents) {
      return { error: "O preço comparativo deve ser maior que o preço de venda." };
    }
  }

  const imageLines = (data.imageUrls || "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  if (imageLines.length === 0) {
    return { error: "Informe pelo menos uma imagem do produto." };
  }

  if (imageLines.length > 6) {
    return { error: "Envie no máximo 6 imagens por produto." };
  }

  const images: string[] = [];
  for (const line of imageLines) {
    const safe = safePublicUrl(line);
    if (!safe) return { error: `Imagem inválida: ${line}. Use um caminho local (/images/...) ou URL https.` };
    images.push(safe);
  }

  if (data.categoryId) {
    const category = await prisma.category.findUnique({
      where: { id: data.categoryId },
      select: { id: true },
    });
    if (!category) return { error: "Categoria não encontrada." };
  }

  const slug = slugify(data.slug || data.name);
  if (!slug) return { error: "Não foi possível gerar o endereço do produto." };

  const base = {
    name: data.name,
    slug,
    sku: data.sku.toUpperCase(),
    shortDescription: data.shortDescription || null,
    description: data.description,
    priceCents,
    compareAtPriceCents,
    lowStockThreshold: data.lowStockThreshold,
    // data.productType virá como "DIGITAL" pelo schema default
    status: data.status,
    isFeatured: data.isFeatured,
    categoryId: data.categoryId || null,
    deliveryInstructions: data.deliveryInstructions || null,
  };

  try {
    if (id) {
      const existing = await prisma.product.findUnique({
        where: { id },
        select: { id: true, stock: true },
      });
      if (!existing) return { error: "Produto não encontrado." };

      await prisma.$transaction(async (tx) => {
        await tx.product.update({
          where: { id },
          data: { ...base, stock: data.stock },
        });

        await tx.productImage.deleteMany({ where: { productId: id } });
        await tx.productImage.createMany({
          data: images.map((url, index) => ({
            productId: id,
            url,
            alt: data.name,
            sortOrder: index,
          })),
        });

        const delta = data.stock - existing.stock;
        if (delta !== 0) {
          await tx.stockMovement.create({
            data: {
              productId: id,
              delta,
              reason: "ADJUSTMENT",
              note: "Ajuste pelo cadastro do produto",
              actorId: admin.id,
            },
          });
        }
      });

      await logAudit({
        actorId: admin.id,
        action: "product.update",
        entity: "Product",
        entityId: id,
        metadata: { name: data.name, priceCents, stock: data.stock },
      });
    } else {
      const created = await prisma.product.create({
        data: {
          ...base,
          stock: data.stock,
          images: {
            create: images.map((url, index) => ({
              url,
              alt: data.name,
              sortOrder: index,
            })),
          },
          ...(data.stock > 0
            ? {
                stockMovements: {
                  create: {
                    delta: data.stock,
                    reason: "RESTOCK",
                    note: "Estoque inicial do cadastro",
                    actorId: admin.id,
                  },
                },
              }
            : {}),
        },
      });

      await logAudit({
        actorId: admin.id,
        action: "product.create",
        entity: "Product",
        entityId: created.id,
        metadata: { name: data.name, priceCents, stock: data.stock },
      });
    }
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return { error: "Já existe um produto com este SKU ou endereço (slug)." };
    }
    console.error("Erro ao salvar produto", error);
    return { error: "Não foi possível salvar o produto." };
  }

  revalidatePath("/admin/produtos");
  revalidatePath("/produtos");
  revalidatePath("/");
  redirect(`/admin/produtos?ok=${id ? "atualizado" : "criado"}`);
}

export async function toggleProductStatusAction(formData: FormData) {
  const admin = await requireAdminAction();
  if (!admin) return;

  const id = String(formData.get("id") || "");
  const product = await prisma.product.findUnique({
    where: { id },
    select: { status: true, name: true },
  });
  if (!product) return;

  const status = product.status === "ACTIVE" ? "DRAFT" : "ACTIVE";
  await prisma.product.update({ where: { id }, data: { status } });

  await logAudit({
    actorId: admin.id,
    action: status === "ACTIVE" ? "product.activate" : "product.deactivate",
    entity: "Product",
    entityId: id,
    metadata: { name: product.name },
  });

  revalidatePath("/admin/produtos");
  revalidatePath("/produtos");
  revalidatePath("/");
}

export async function adjustStockAction(
  _state: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const admin = await requireAdminAction();
  if (!admin) return { error: "Acesso negado." };

  const productId = String(formData.get("productId") || "");
  const delta = Number(formData.get("delta"));
  const note = String(formData.get("note") || "").trim().slice(0, 200);

  if (!productId || !Number.isInteger(delta) || delta === 0) {
    return { error: "Informe uma quantidade inteira diferente de zero." };
  }

  const product = await prisma.product.findUnique({
    where: { id: productId },
    select: { name: true, stock: true },
  });
  if (!product) return { error: "Produto não encontrado." };

  if (delta < 0) {
    const updated = await prisma.product.updateMany({
      where: { id: productId, stock: { gte: Math.abs(delta) } },
      data: { stock: { decrement: Math.abs(delta) } },
    });
    if (updated.count !== 1) {
      return { error: `Estoque insuficiente. Disponível: ${product.stock}.` };
    }
  } else {
    await prisma.product.update({
      where: { id: productId },
      data: { stock: { increment: delta } },
    });
  }

  await prisma.stockMovement.create({
    data: {
      productId,
      delta,
      reason: delta > 0 ? "RESTOCK" : "ADJUSTMENT",
      note: note || (delta > 0 ? "Entrada manual de estoque" : "Saída manual de estoque"),
      actorId: admin.id,
    },
  });

  await logAudit({
    actorId: admin.id,
    action: "stock.adjust",
    entity: "Product",
    entityId: productId,
    metadata: { delta, note },
  });

  revalidatePath("/admin/estoque");
  revalidatePath("/admin/produtos");
  revalidatePath("/produtos");
  return { success: `Estoque de "${product.name}" atualizado (${delta > 0 ? "+" : ""}${delta}).` };
}

export async function saveCategoryAction(
  _state: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const admin = await requireAdminAction();
  if (!admin) return { error: "Acesso negado." };

  const id = String(formData.get("id") || "").trim();
  const parsed = categorySchema.safeParse({
    name: formData.get("name"),
    description: formData.get("description") || undefined,
    imageUrl: formData.get("imageUrl") || undefined,
    isActive: formData.get("isActive"),
  });

  if (!parsed.success) {
    return {
      error: firstError(parsed.error),
      fieldErrors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }

  const imageUrl = parsed.data.imageUrl ? safePublicUrl(parsed.data.imageUrl) : null;
  if (parsed.data.imageUrl && !imageUrl) {
    return { error: "Imagem da categoria inválida. Use /images/... ou URL https." };
  }

  const slug = slugify(parsed.data.name);
  if (!slug) return { error: "Nome de categoria inválido." };

  try {
    if (id) {
      await prisma.category.update({
        where: { id },
        data: {
          name: parsed.data.name,
          slug,
          description: parsed.data.description || null,
          imageUrl,
          isActive: parsed.data.isActive,
        },
      });
    } else {
      await prisma.category.create({
        data: {
          name: parsed.data.name,
          slug,
          description: parsed.data.description || null,
          imageUrl,
          isActive: parsed.data.isActive,
        },
      });
    }
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return { error: "Já existe uma categoria com este nome." };
    }
    return { error: "Não foi possível salvar a categoria." };
  }

  await logAudit({
    actorId: admin.id,
    action: id ? "category.update" : "category.create",
    entity: "Category",
    entityId: id || undefined,
    metadata: { name: parsed.data.name },
  });

  revalidatePath("/admin/categorias");
  revalidatePath("/");
  return { success: id ? "Categoria atualizada." : "Categoria criada." };
}

export async function toggleCategoryAction(formData: FormData) {
  const admin = await requireAdminAction();
  if (!admin) return;

  const id = String(formData.get("id") || "");
  const category = await prisma.category.findUnique({
    where: { id },
    select: { isActive: true },
  });
  if (!category) return;

  await prisma.category.update({
    where: { id },
    data: { isActive: !category.isActive },
  });

  await logAudit({
    actorId: admin.id,
    action: category.isActive ? "category.deactivate" : "category.activate",
    entity: "Category",
    entityId: id,
  });

  revalidatePath("/admin/categorias");
  revalidatePath("/");
}

export async function updateOrderStatusAction(
  _state: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const admin = await requireAdminAction();
  if (!admin) return { error: "Acesso negado." };

  const orderId = String(formData.get("orderId") || "");
  const status = String(formData.get("status") || "");

  if (!ORDER_STATUSES.includes(status)) return { error: "Status inválido." };

  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { items: true },
  });
  if (!order) return { error: "Pedido não encontrado." };
  if (order.status === status) return { success: "O pedido já está neste status." };

  const cancelling = status === "CANCELLED" && order.status !== "CANCELLED";

  try {
    await prisma.$transaction(async (tx) => {
      await tx.order.update({
        where: { id: orderId },
        data: {
          status,
          ...(status === "CANCELLED" ? { canceledAt: new Date() } : {}),
          ...(status === "PAID"
            ? { paymentStatus: "APPROVED", paidAt: order.paidAt || new Date() }
            : {}),
          ...(status === "REFUNDED" ? { paymentStatus: "REFUNDED" } : {}),
        },
      });

      if (status === "PAID" || status === "REFUNDED") {
        await tx.payment.updateMany({
          where: { orderId },
          data: {
            status: status === "PAID" ? "APPROVED" : "REFUNDED",
            paidAt: status === "PAID" ? order.paidAt || new Date() : undefined,
          },
        });
      }

      if (cancelling) {
        for (const item of order.items) {
          if (!item.productId) continue;
          await tx.product.update({
            where: { id: item.productId },
            data: { stock: { increment: item.quantity } },
          });
          await tx.stockMovement.create({
            data: {
              productId: item.productId,
              delta: item.quantity,
              reason: "CANCELLATION",
              note: `Cancelamento do pedido ${order.number}`,
              orderId: order.id,
              actorId: admin.id,
            },
          });
        }
      }

      await tx.notification.create({
        data: {
          userId: order.userId,
          type: "ORDER",
          title: `Pedido ${order.number} atualizado`,
          message: status === "PAID"
            ? "Pagamento confirmado. Seu pedido entrou em preparação."
            : `O status do seu pedido agora é: ${status}.`,
          link: `/pedido/${order.number}`,
        },
      });
    });
  } catch (error) {
    console.error("Erro ao atualizar pedido", error);
    return { error: "Não foi possível atualizar o pedido." };
  }

  if (status === "PAID" && order.paymentStatus !== "APPROVED") {
    const appUrl = process.env.APP_URL || "http://localhost:3000";
    await sendEmail({
      to: order.customerEmail,
      subject: `Pedido ${order.number} confirmado — Souza Store Online`,
      template: "ORDER_CONFIRMATION",
      orderId: order.id,
      userId: order.userId,
      html: orderConfirmationEmail({
        customerName: order.customerName,
        orderNumber: order.number,
        totalLabel: new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(
          order.totalCents / 100,
        ),
        items: order.items.map((item) => ({
          name: item.productName,
          quantity: item.quantity,
          totalLabel: new Intl.NumberFormat("pt-BR", {
            style: "currency",
            currency: "BRL",
          }).format(item.totalCents / 100),
        })),
        orderUrl: `${appUrl}/pedido/${order.number}`,
      }),
    }).catch(() => undefined);
  }

  await logAudit({
    actorId: admin.id,
    action: "order.status",
    entity: "Order",
    entityId: orderId,
    metadata: { from: order.status, to: status },
  });

  revalidatePath("/admin/pedidos");
  revalidatePath(`/admin/pedidos/${orderId}`);
  revalidatePath("/conta/pedidos");
  revalidatePath(`/pedido/${order.number}`);
  return { success: `Status atualizado para ${status}.` };
}

export async function deliverDigitalItemAction(
  _state: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const admin = await requireAdminAction();
  if (!admin) return { error: "Acesso negado." };

  const itemId = String(formData.get("itemId") || "");
  const item = await prisma.orderItem.findUnique({
    where: { id: itemId },
    include: {
      order: { select: { id: true, number: true, userId: true, customerEmail: true, customerName: true, paymentStatus: true, status: true } },
      product: { select: { id: true, name: true, deliveryInstructions: true } },
    },
  });

  if (!item) return { error: "Item não encontrado." };
  if (item.productType !== "DIGITAL") {
    return { error: "Este item não é um produto digital." };
  }
  if (item.order.paymentStatus !== "APPROVED") {
    return { error: "O pagamento deste pedido ainda não foi confirmado. A entrega foi bloqueada." };
  }
  if (!["PAID", "PROCESSING", "SHIPPED", "COMPLETED"].includes(item.order.status)) {
    return { error: "O pedido não está em um status que permita entrega." };
  }

  const instructions =
    item.product?.deliveryInstructions?.trim() ||
    "A entrega deste produto será combinada com você pelo chat da loja. Responda esta mensagem para receber o acesso.";

  const appUrl = process.env.APP_URL || "http://localhost:3000";
  const conversation = await getOrCreateOpenConversation(item.order.userId);

  const chatResult = await createChatMessage({
    conversationId: conversation.id,
    user: admin,
    type: "TEXT",
    body: `Entrega digital — ${item.productName}\n\nPedido ${item.order.number}\n\n${instructions}\n\nEste conteúdo é pessoal. Se precisar de ajuda, responda por aqui.`,
  });

  const chatOk = !("error" in chatResult);

  const emailResult = await sendEmail({
    to: item.order.customerEmail,
    subject: `Entrega digital — ${item.productName.split(" — ")[0]} | Souza Store Online`,
    template: "DIGITAL_DELIVERY",
    orderId: item.order.id,
    userId: item.order.userId,
    html: digitalDeliveryEmail({
      customerName: item.order.customerName,
      orderNumber: item.order.number,
      productName: item.productName,
      instructions,
      orderUrl: `${appUrl}/pedido/${item.order.number}`,
    }),
  });

  const emailOk = emailResult.ok;
  const anySuccess = chatOk || emailOk;

  await prisma.$transaction([
    prisma.delivery.create({
      data: {
        orderItemId: item.id,
        channel: "BOTH",
        status: anySuccess ? "SENT" : "FAILED",
        sentById: admin.id,
        sentAt: anySuccess ? new Date() : null,
        error: emailOk ? null : emailResult.error,
      },
    }),
    prisma.orderItem.update({
      where: { id: item.id },
      data: anySuccess
        ? { deliveryStatus: "DELIVERED", deliveredAt: new Date() }
        : {},
    }),
    prisma.notification.create({
      data: {
        userId: item.order.userId,
        type: "DELIVERY",
        title: "Entrega digital atualizada",
        message: anySuccess
          ? `A entrega de "${item.productName}" foi enviada para o seu chat e e-mail.`
          : `Tentamos enviar "${item.productName}", mas o e-mail falhou. Fale com a loja pelo chat.`,
        link: `/pedido/${item.order.number}`,
      },
    }),
  ]);

  await logAudit({
    actorId: admin.id,
    action: "delivery.digital",
    entity: "OrderItem",
    entityId: item.id,
    metadata: { order: item.order.number, chatOk, emailOk },
  });

  revalidatePath(`/admin/pedidos/${item.order.id}`);
  revalidatePath(`/pedido/${item.order.number}`);
  revalidatePath("/conta/pedidos");

  if (!emailOk && !chatOk) {
    return { error: `A entrega não pôde ser enviada. ${emailResult.error || ""}` };
  }

  return {
    success: emailOk
      ? "Entrega enviada pelo chat e por e-mail."
      : `Entrega enviada pelo chat. O e-mail falhou: ${emailResult.error || "verifique o SMTP"}.`,
  };
}

export async function closeExpiredConversationAction(formData: FormData) {
  const admin = await requireAdminAction();
  if (!admin) return;
  const id = String(formData.get("id") || "");

  const conversation = await prisma.conversation.findUnique({
    where: { id },
    select: { id: true, customerId: true },
  });
  if (!conversation) return;

  await prisma.conversation.update({
    where: { id },
    data: {
      status: "CLOSED",
      openKey: null,
      lastMessageAt: new Date(),
      messages: {
        create: {
          senderId: admin.id,
          senderRole: "ADMIN",
          type: "SYSTEM",
          body: "Atendimento encerrado pela loja.",
        },
      },
    },
  });

  emitChatEvent("chat:status", { conversationId: id, status: "CLOSED" }, [
    `user:${conversation.customerId}`,
    "admins",
  ]);

  await logAudit({
    actorId: admin.id,
    action: "conversation.close",
    entity: "Conversation",
    entityId: id,
  });

  revalidatePath("/admin/conversas");
}

const SETTING_KEYS: Record<string, string> = {
  storeName: "store_name",
  announcement: "announcement",
  supportEmail: "support_email",
  supportWhatsapp: "support_whatsapp",
  instagram: "instagram",
  freeShippingMinCents: "free_shipping_min_cents",
  shippingFlatCents: "shipping_flat_cents",
  storeCity: "store_city",
  storeState: "store_state",
  returnPolicy: "return_policy",
};

export async function saveSettingsAction(
  _state: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const admin = await requireAdminAction();
  if (!admin) return { error: "Acesso negado." };

  const values: Record<string, string> = {
    storeName: String(formData.get("storeName") || "").trim().slice(0, 80),
    announcement: String(formData.get("announcement") || "").trim().slice(0, 160),
    supportEmail: String(formData.get("supportEmail") || "").trim().toLowerCase().slice(0, 254),
    supportWhatsapp: String(formData.get("supportWhatsapp") || "").trim().slice(0, 30),
    instagram: String(formData.get("instagram") || "").trim().slice(0, 300),
    freeShippingMinCents: String(formData.get("freeShipping") || "").trim(),
    shippingFlatCents: String(formData.get("shippingFlat") || "").trim(),
    storeCity: String(formData.get("storeCity") || "").trim().slice(0, 80),
    storeState: String(formData.get("storeState") || "").trim().toUpperCase().slice(0, 40),
    returnPolicy: String(formData.get("returnPolicy") || "").trim().slice(0, 500),
  };

  if (!values.storeName) return { error: "Informe o nome da loja." };
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(values.supportEmail)) {
    return { error: "Informe um e-mail de atendimento válido." };
  }
  if (values.instagram && !safePublicUrl(values.instagram)) {
    return { error: "O link do Instagram deve começar com https://." };
  }

  const freeShipping = parseBRLToCents(values.freeShippingMinCents);
  const shippingFlat = parseBRLToCents(values.shippingFlatCents);
  if (freeShipping === null || shippingFlat === null) {
    return { error: "Informe valores de frete válidos, como 29,90." };
  }

  const finalValues: Record<string, string> = {
    ...values,
    freeShippingMinCents: String(freeShipping),
    shippingFlatCents: String(shippingFlat),
  };

  await prisma.$transaction(
    Object.entries(SETTING_KEYS).map(([field, key]) =>
      prisma.storeSetting.upsert({
        where: { key },
        update: { value: finalValues[field] ?? "" },
        create: { key, value: finalValues[field] ?? "" },
      }),
    ),
  );

  await logAudit({
    actorId: admin.id,
    action: "settings.update",
    entity: "StoreSetting",
    metadata: { storeName: values.storeName },
  });

  revalidatePath("/admin/configuracoes");
  revalidatePath("/", "layout");
  return { success: "Configurações salvas. A loja já usa os novos dados." };
}

export async function sendTestEmailAction(
  _state: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const admin = await requireAdminAction();
  if (!admin) return { error: "Acesso negado." };

  const to = String(formData.get("to") || admin.email).trim().toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(to)) return { error: "Informe um e-mail válido." };

  const result = await sendEmail({
    to,
    subject: "Teste de e-mail — Souza Store Online",
    template: "TEST",
    userId: admin.id,
    html: testEmail(),
    text: "Teste de e-mail da Souza Store Online.",
  });

  if (!result.ok) return { error: result.error };

  revalidatePath("/admin/configuracoes");
  return { success: `E-mail de teste enviado para ${to}.` };
}
