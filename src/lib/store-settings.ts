import "server-only";
import { prisma } from "@/lib/prisma";

export type StoreSettings = {
  storeName: string;
  announcement: string;
  supportEmail: string;
  supportWhatsapp: string;
  instagram: string;
  freeShippingMinCents: number;
  shippingFlatCents: number;
  storeCity: string;
  storeState: string;
  returnPolicy: string;
};

const defaults: StoreSettings = {
  storeName: "Souza Store Online",
  announcement: "Curadoria digital e objetos para o seu dia a dia.",
  supportEmail: "contato@souzastoreonline.com",
  supportWhatsapp: "",
  instagram: "",
  freeShippingMinCents: 29900,
  shippingFlatCents: 1990,
  storeCity: "São Paulo",
  storeState: "SP",
  returnPolicy: "7 dias para solicitar troca ou devolução.",
};

export async function getStoreSettings(): Promise<StoreSettings> {
  "use cache";
  const rows = await prisma.storeSetting.findMany();
  const map = new Map(rows.map((row) => [row.key, row.value]));

  return {
    storeName: map.get("store_name") || defaults.storeName,
    announcement: map.get("announcement") || defaults.announcement,
    supportEmail: map.get("support_email") || defaults.supportEmail,
    supportWhatsapp: map.get("support_whatsapp") || defaults.supportWhatsapp,
    instagram: map.get("instagram") || defaults.instagram,
    freeShippingMinCents: Number(map.get("free_shipping_min_cents")) || defaults.freeShippingMinCents,
    shippingFlatCents: Number(map.get("shipping_flat_cents")) || defaults.shippingFlatCents,
    storeCity: map.get("store_city") || defaults.storeCity,
    storeState: map.get("store_state") || defaults.storeState,
    returnPolicy: map.get("return_policy") || defaults.returnPolicy,
  };
}
