import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const categories = [
  {
    name: "Digitais",
    slug: "digitais",
    description: "Materiais e experiências entregues diretamente para você.",
    imageUrl: "/images/products/digital-editorial.svg",
    sortOrder: 1,
  },
];

const products = [
  {
    name: "Pacote Criativo — Presets & Templates",
    slug: "pacote-criativo",
    sku: "SS-DIG-001",
    category: "digitais",
    shortDescription: "Uma direção visual completa para seus próximos projetos.",
    description:
      "Um pacote digital com presets para Lightroom, modelos editáveis e um guia de direção de arte. O acesso é enviado após a confirmação do pagamento, pelo chat e pelo e-mail cadastrado na compra.",
    priceCents: 9700,
    compareAtPriceCents: 14700,
    stock: 999,
    lowStockThreshold: 0,
    isFeatured: true,
    image: "/images/products/digital-editorial.svg",
  },
  {
    name: "Guia de Estilo Pessoal",
    slug: "guia-estilo-pessoal",
    sku: "SS-DIG-002",
    category: "digitais",
    shortDescription: "Um guia curadoril de moda e design para o dia a dia.",
    description:
      "Um PDF com 30 páginas de inspirações visuais, paletas de cores e recomendações de peças atemporais. Acesso imediato após o pagamento.",
    priceCents: 4900,
    compareAtPriceCents: null,
    stock: 999,
    lowStockThreshold: 0,
    isFeatured: false,
    image: "/images/products/digital-editorial.svg",
  },
  {
    name: "Template de Site Figma",
    slug: "template-site-figma",
    sku: "SS-DIG-003",
    category: "digitais",
    shortDescription: "Kit completo de telas e componentes para seu portfólio.",
    description:
      "Um conjunto de 25 telas Figma organizadas em seções de header, sobre, serviços, depoimentos e contato. Totalmente editável e pronto para uso.",
    priceCents: 12900,
    compareAtPriceCents: 19900,
    stock: 999,
    lowStockThreshold: 0,
    isFeatured: false,
    image: "/images/products/digital-editorial.svg",
  },
  {
    name: "Presets de Luz e Cor para Lightroom",
    slug: "presets-luz-cor",
    sku: "SS-DIG-004",
    category: "digitais",
    shortDescription: "12 presets desenvolvidos para transformar suas fotos rapidamente.",
    description:
      "Presets em XMP para Lightroom Desktop e Mobile. Crie atmosfera cinematográfica em um clique. Inclui guia de uso.",
    priceCents: 3900,
    compareAtPriceCents: null,
    stock: 999,
    lowStockThreshold: 0,
    isFeatured: false,
    image: "/images/products/digital-editorial.svg",
  },
  {
    name: "Mini-Curso: Fotografia Mobile",
    slug: "minicurso-fotografia-mobile",
    sku: "SS-DIG-005",
    category: "digitais",
    shortDescription: "Grave fotos incríveis com o celular do zero ao avançado.",
    description:
      "Videoaulas em 4 módulos cobrindo luz, composição, edição e compartilhamento. Acesso vitalício após a compra.",
    priceCents: 7900,
    compareAtPriceCents: 12900,
    stock: 999,
    lowStockThreshold: 0,
    isFeatured: false,
    image: "/images/products/digital-editorial.svg",
  },
];

const settings: Record<string, string> = {
  store_name: "Souza Store Online",
  announcement: "Curadoria digital e produtos para o seu dia a dia.",
  support_email: "contato@souzastoreonline.com",
  support_whatsapp: "",
  instagram: "",
  free_shipping_min_cents: "0",
  shipping_flat_cents: "0",
  store_city: "",
  store_state: "",
  return_policy: "7 dias para solicitar reembolso em produtos digitais com falha de entrega ou arquivo corrompido, conforme o Código de Defesa do Consumidor.",
};

async function main() {
  if (!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD) {
    throw new Error("Defina ADMIN_EMAIL e ADMIN_PASSWORD no arquivo .env antes de rodar o seed.");
  }

  const adminPasswordHash = await bcrypt.hash(process.env.ADMIN_PASSWORD, 12);
  const admin = await prisma.user.upsert({
    where: { email: process.env.ADMIN_EMAIL.toLowerCase() },
    update: {
      name: process.env.ADMIN_NAME || "Souza Store",
      passwordHash: adminPasswordHash,
      role: "ADMIN",
      emailVerifiedAt: new Date(),
    },
    create: {
      name: process.env.ADMIN_NAME || "Souza Store",
      email: process.env.ADMIN_EMAIL.toLowerCase(),
      passwordHash: adminPasswordHash,
      role: "ADMIN",
      emailVerifiedAt: new Date(),
    },
  });

  const demoPasswordHash = await bcrypt.hash("Cliente@123456", 12);
  const demoCustomer = await prisma.user.upsert({
    where: { email: "cliente@demo.com" },
    update: {},
    create: {
      name: "Cliente Demo",
      email: "cliente@demo.com",
      passwordHash: demoPasswordHash,
      role: "CUSTOMER",
      emailVerifiedAt: new Date(),
    },
  });

  for (const category of categories) {
    await prisma.category.upsert({
      where: { slug: category.slug },
      update: {
        name: category.name,
        description: category.description,
        imageUrl: category.imageUrl,
        sortOrder: category.sortOrder,
        isActive: true,
      },
      create: category,
    });
  }

  const categoryMap = new Map(
    (await prisma.category.findMany()).map((category) => [category.slug, category.id]),
  );

  for (const item of products) {
    const { category, image, ...data } = item;
    const product = await prisma.product.upsert({
      where: { slug: item.slug },
      update: {
        ...data,
        categoryId: category ? categoryMap.get(category) : null,
        status: "ACTIVE",
      },
      create: {
        ...data,
        categoryId: category ? categoryMap.get(category) : null,
        status: "ACTIVE",
      },
    });

    await prisma.productImage.deleteMany({ where: { productId: product.id } });
    await prisma.productImage.create({
      data: { productId: product.id, url: image, alt: item.name, sortOrder: 0 },
    });
  }

  for (const [key, value] of Object.entries(settings)) {
    await prisma.storeSetting.upsert({
      where: { key },
      update: { value },
      create: { key, value },
    });
  }

  const conversationCount = await prisma.conversation.count({
    where: { customerId: demoCustomer.id },
  });

  if (conversationCount === 0) {
    const conversation = await prisma.conversation.create({
      data: {
        customerId: demoCustomer.id,
        subject: "Dúvida sobre o Pacote Criativo",
        openKey: demoCustomer.id,
        adminUnreadCount: 0,
        customerUnreadCount: 1,
        messages: {
          create: [
            {
              senderId: demoCustomer.id,
              senderRole: "CUSTOMER",
              type: "TEXT",
              body: "Olá! O Pacote Criativo inclui os presets para Lightroom?",
            },
            {
              senderId: admin.id,
              senderRole: "ADMIN",
              type: "TEXT",
              body: "Olá! Inclui sim. São 24 presets, 12 templates e um guia de uso. Posso te enviar o link aqui mesmo após a compra.",
            },
          ],
        },
      },
    });
    await prisma.conversation.update({
      where: { id: conversation.id },
      data: { lastMessageAt: new Date() },
    });
  }

  console.log("Banco inicializado com sucesso.");
  console.log(`Admin: ${admin.email}`);
  console.log("Cliente de teste: cliente@demo.com / Cliente@123456");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });