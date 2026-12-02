import { requireUser } from "@/lib/auth";
import { getStoreSettings } from "@/lib/store-settings";
import { CheckoutForm } from "@/components/checkout/checkout-form";

export const metadata = { title: "Checkout" };

export default async function CheckoutPage() {
  const user = await requireUser("/checkout");
  const settings = await getStoreSettings();

  return (
    <div className="shell py-12 md:py-16">
      <p className="eyebrow">Finalizar compra</p>
      <h1 className="mt-4 text-5xl font-medium tracking-[-0.055em] md:text-6xl">
        Quase lá<span className="font-display italic">.</span>
      </h1>
      <p className="mt-4 max-w-lg text-sm leading-relaxed text-smoke">
        Confira seus dados e escolha como deseja pagar. Você poderá acompanhar
        tudo na sua conta.
      </p>
      <div className="mt-10">
        <CheckoutForm
          user={{ name: user.name, email: user.email }}
          freeShippingMinCents={settings.freeShippingMinCents}
          shippingFlatCents={settings.shippingFlatCents}
        />
      </div>
    </div>
  );
}
