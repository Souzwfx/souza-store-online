import { OrderDetailView } from "@/app/(store)/pedido/[number]/page";

export default async function AccountOrderPage({
  params,
}: {
  params: Promise<{ number: string }>;
}) {
  const { number } = await params;
  return <OrderDetailView orderNumber={number} />;
}
