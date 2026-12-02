import { z } from "zod";

export const emailSchema = z
  .string()
  .trim()
  .min(1, "Informe seu e-mail.")
  .email("Digite um e-mail válido.")
  .max(254, "E-mail muito longo.")
  .transform((value) => value.toLowerCase());

export const passwordSchema = z
  .string()
  .min(8, "A senha deve ter pelo menos 8 caracteres.")
  .max(72, "A senha deve ter no máximo 72 caracteres.")
  .regex(/[A-Za-z]/, "A senha deve conter pelo menos uma letra.")
  .regex(/[0-9]/, "A senha deve conter pelo menos um número.");

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Informe sua senha."),
});

export const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Informe o nome completo.")
    .max(80, "Nome muito longo."),
  email: emailSchema,
  password: passwordSchema,
  acceptTerms: z.literal("on", {
    error: "Você precisa aceitar os termos para criar a conta.",
  }),
});

export const productSchema = z.object({
  name: z.string().trim().min(2, "Informe o nome do produto.").max(140),
  slug: z.string().trim().max(160).optional(),
  sku: z.string().trim().min(2, "Informe o SKU.").max(60),
  shortDescription: z.string().trim().max(220).optional(),
  description: z.string().trim().min(10, "Descreva o produto com pelo menos 10 caracteres."),
  price: z.string().trim().min(1, "Informe o preço."),
  compareAtPrice: z.string().trim().optional(),
  stock: z.coerce.number().int().min(0, "O estoque não pode ser negativo."),
  lowStockThreshold: z.coerce.number().int().min(0).default(5),
  productType: z.enum(["DIGITAL"]),
  status: z.enum(["DRAFT", "ACTIVE", "ARCHIVED"]),
  categoryId: z.string().trim().optional(),
  imageUrls: z.string().trim().max(3000).optional(),
  deliveryInstructions: z.string().trim().max(5000).optional(),
  isFeatured: z.preprocess((value) => value === "on", z.boolean()),
});

export const categorySchema = z.object({
  name: z.string().trim().min(2, "Informe o nome da categoria.").max(80),
  description: z.string().trim().max(300).optional(),
  imageUrl: z.string().trim().max(1000).optional(),
  isActive: z.preprocess((value) => value === "on", z.boolean()),
});

export const stockAdjustmentSchema = z.object({
  productId: z.string().min(1),
  delta: z.coerce.number().int().refine((value) => value !== 0, "Informe uma quantidade diferente de zero."),
  note: z.string().trim().max(200).optional(),
});

export const checkoutItemSchema = z.object({
  productId: z.string().min(1),
  quantity: z.coerce.number().int().min(1).max(20),
});

export const checkoutSchema = z.object({
  items: z.array(checkoutItemSchema).min(1, "Seu carrinho está vazio."),
  paymentMethod: z.enum(["PIX", "CARD"]),
  customerName: z.string().trim().min(2, "Informe seu nome.").max(120),
  customerEmail: emailSchema,
  customerPhone: z.string().trim().max(30).optional(),
  notes: z.string().trim().max(500).optional(),
});

export const messageSchema = z.object({
  conversationId: z.string().min(1),
  body: z.string().trim().max(4000).optional(),
  type: z.enum(["TEXT", "PRODUCT", "IMAGE", "FILE"]).default("TEXT"),
  productId: z.string().optional(),
  attachmentId: z.string().optional(),
  clientMessageId: z.string().max(80).optional(),
});

export const productSearchSchema = z.object({
  query: z.string().trim().max(80).default(""),
  limit: z.coerce.number().int().min(1).max(30).default(10),
});

export function parseBRLToCents(value: string) {
  const normalized = value
    .replace(/[^\d,.-]/g, "")
    .replace(/\./g, "")
    .replace(",", ".");
  const parsed = Number(normalized);
  if (!Number.isFinite(parsed) || parsed < 0) return null;
  return Math.round(parsed * 100);
}