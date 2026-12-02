import type { Metadata } from "next";
import { Manrope, Instrument_Serif } from "next/font/google";
import { Toaster } from "sonner";
import { CartProvider } from "@/components/cart/cart-provider";
import "./globals.css";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

export const instant = false;

export const metadata: Metadata = {
  metadataBase: new URL(process.env.APP_URL || "http://localhost:3000"),
  title: {
    default: "Souza Store Online",
    template: "%s — Souza Store Online",
  },
  description:
    "Curadoria de objetos e produtos digitais com atendimento próximo, entrega segura e uma experiência de compra pensada nos detalhes.",
  openGraph: {
    title: "Souza Store Online",
    description:
      "Curadoria de objetos e produtos digitais com atendimento próximo e entrega segura.",
    type: "website",
    locale: "pt_BR",
    siteName: "Souza Store Online",
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      className={`${manrope.variable} ${instrumentSerif.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-ink text-bone">
        <CartProvider>{children}</CartProvider>
        <Toaster
          theme="dark"
          position="top-center"
          toastOptions={{
            style: {
              background: "#121212",
              border: "1px solid rgba(255,255,255,.14)",
              color: "#f2efe9",
            },
          }}
        />
      </body>
    </html>
  );
}
