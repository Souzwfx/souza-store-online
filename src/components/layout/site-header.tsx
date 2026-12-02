import { getCurrentUser } from "@/lib/auth";
import { getCategories } from "@/lib/catalog";
import { getStoreSettings } from "@/lib/store-settings";
import { HeaderClient } from "./header-client";

export async function SiteHeader() {
  const [user, categories, settings] = await Promise.all([
    getCurrentUser(),
    getCategories(),
    getStoreSettings(),
  ]);

  return (
    <HeaderClient
      user={user}
      categories={categories.map(({ id, name, slug }) => ({ id, name, slug }))}
      storeName={settings.storeName}
      announcement={settings.announcement}
    />
  );
}
