"use client";

import { createContext, useContext, useMemo, useSyncExternalStore } from "react";
import type { ReactNode } from "react";
import type { Product } from "@/lib/catalogue/types";
import { addCartItem, cartTotals, consumeCartItems, readCart, removeCartItem, resolveCart, setCartQuantity } from "@/lib/cart/cart";
import type { CartChange, CartItem, CartLine } from "@/lib/cart/cart";
import { getCartSnapshot, getServerCartSnapshot, subscribeToCart, writeCart } from "@/lib/cart/storage";

interface CartContextValue {
  ready: boolean;
  persistent: boolean;
  lines: CartLine[];
  totals: ReturnType<typeof cartTotals>;
  addItem: (item: CartItem) => string | undefined;
  setQuantity: (item: CartItem) => string | undefined;
  removeItem: (item: Pick<CartItem, "productId" | "sku">) => void;
  completeOrder: (items: CartItem[]) => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ catalogue, children }: { catalogue: Product[]; children: ReactNode }) {
  const snapshot = useSyncExternalStore(subscribeToCart, getCartSnapshot, getServerCartSnapshot);
  const value = useMemo<CartContextValue>(() => {
    const lines = resolveCart(catalogue, readCart(snapshot.raw));

    function change(update: (items: CartItem[]) => CartChange) {
      // Read the latest persisted state before each mutation, not a stale render.
      const result = update(readCart(getCartSnapshot().raw));
      if (!result.error) writeCart(result.items);
      return result.error;
    }

    return {
      ready: snapshot.raw !== null,
      persistent: snapshot.persistent,
      lines,
      totals: cartTotals(lines),
      addItem: (item) => change((items) => addCartItem(catalogue, items, item)),
      setQuantity: (item) => change((items) => setCartQuantity(catalogue, items, item)),
      removeItem: (item) => change((items) => ({ items: removeCartItem(items, item) })),
      completeOrder: (submitted) => change((items) => ({ items: consumeCartItems(items, submitted) })),
    };
  }, [catalogue, snapshot]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used within CartProvider");
  return context;
}
