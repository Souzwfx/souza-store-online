import { CartView } from "@/components/cart/cart-view";
import { getStoreSettings } from "@/lib/store-settings";

export const metadata = { title: "Carrinho" };

export default async function CartPage() {
  const settings = await getStoreSettings();

  return (
    <div className="shell py-12 md:py-16">
      <p className="eyebrow">Sua seleção</p>
      <h1 className="mt-4 text-5xl font-medium tracking-[-0.055em] md:text-6xl">
        Carrinho<span className="font-display italic">.</span>
      </h1>
      <div className="mt-10">
        <CartView
          freeShippingMinCents={settings.freeShippingMinCents}
          shippingFlatCents={settings.shippingFlatCents}
        />
      </div>
    </div>
  );
}
