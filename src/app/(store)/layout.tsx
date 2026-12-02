import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { CustomerChatWidget } from "@/components/chat/customer-chat-widget";
import { getCurrentUser } from "@/lib/auth";

export default async function StoreLayout({ children }: LayoutProps<"/">) {
  const user = await getCurrentUser();

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <SiteFooter />
      <CustomerChatWidget user={user ? { id: user.id, name: user.name } : null} />
    </div>
  );
}
