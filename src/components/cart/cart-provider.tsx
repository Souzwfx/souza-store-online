"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { toast } from "sonner";

export type CartItem = {
  productId: string;
  slug: string;
  name: string;
  priceCents: number;
  imageUrl: string | null;
  quantity: number;
  stock: number;
  productType?: string;
};

type StoredCart = { version: 1; items: CartItem[] };

type CartContextValue = {
  items: CartItem[];
  isReady: boolean;
  count: number;
  subtotalCents: number;
  addItem: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "souza-store-cart-v1";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as StoredCart;
        if (parsed?.version === 1 && Array.isArray(parsed.items)) {
          // eslint-disable-next-line react-hooks/set-state-in-effect -- hidrata o carrinho salvo no navegador
          setItems(parsed.items.filter((item) => item.quantity > 0));
        }
      }
    } catch {
      window.localStorage.removeItem(STORAGE_KEY);
    }
    setIsReady(true);
  }, []);

  useEffect(() => {
    if (!isReady) return;
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ version: 1, items } satisfies StoredCart),
    );
  }, [items, isReady]);

  const addItem = useCallback(
    (item: Omit<CartItem, "quantity">, quantity = 1) => {
      setItems((current) => {
        const existing = current.find((entry) => entry.productId === item.productId);
        const max = Math.max(0, item.stock);

        if (max === 0) {
          toast.error("Este produto está esgotado.");
          return current;
        }

        if (!existing) {
          toast.success("Produto adicionado ao carrinho.");
          return [
            ...current,
            { ...item, quantity: Math.min(quantity, max) },
          ];
        }

        const nextQuantity = Math.min(existing.quantity + quantity, max);
        if (nextQuantity === existing.quantity) {
          toast.info("Você já adicionou o máximo disponível em estoque.");
          return current;
        }

        toast.success("Quantidade atualizada no carrinho.");
        return current.map((entry) =>
          entry.productId === item.productId
            ? { ...entry, quantity: nextQuantity, stock: max }
            : entry,
        );
      });
    },
    [],
  );

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    setItems((current) =>
      current
        .map((item) =>
          item.productId === productId
            ? {
                ...item,
                quantity: Math.max(0, Math.min(quantity, item.stock)),
              }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  }, []);

  const removeItem = useCallback((productId: string) => {
    setItems((current) => current.filter((item) => item.productId !== productId));
    toast.success("Produto removido do carrinho.");
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

  const value = useMemo<CartContextValue>(() => {
    const count = items.reduce((total, item) => total + item.quantity, 0);
    const subtotalCents = items.reduce(
      (total, item) => total + item.priceCents * item.quantity,
      0,
    );
    return {
      items,
      isReady,
      count,
      subtotalCents,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
    };
  }, [items, isReady, addItem, updateQuantity, removeItem, clearCart]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart precisa estar dentro de CartProvider.");
  return context;
}
