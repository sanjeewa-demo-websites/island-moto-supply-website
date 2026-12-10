import type { Product, ProductVariant } from "../catalogue/types";
import { availableQuantity, sellingPrice } from "../catalogue/pricing";

export const CART_STORAGE_KEY = "island-moto-supply.cart.v1";
export const CART_MAX_QUANTITY = 9999;
export const CART_MAX_LINES = 200;
export const CART_LINE_LIMIT_MESSAGE = `Your cart can contain up to ${CART_MAX_LINES} different product options. Remove an option to continue.`;

export interface CartItem {
  productId: string;
  sku: string;
  quantity: number;
}

export interface CartLine {
  item: CartItem;
  product?: Product;
  variant?: ProductVariant;
  limit: number;
  issue?: string;
  unitPriceLkr: number;
  lineTotalLkr: number;
  savingsLkr: number;
}

export type CartChange = { items: CartItem[]; error?: string };

export function sameCartItem(a: Pick<CartItem, "productId" | "sku">, b: Pick<CartItem, "productId" | "sku">): boolean {
  return a.productId === b.productId && a.sku === b.sku;
}

export function cartItemKey(item: Pick<CartItem, "productId" | "sku">): string {
  return JSON.stringify([item.productId, item.sku]);
}

function isQuantity(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value > 0 && value <= CART_MAX_QUANTITY;
}

/** Local storage is untrusted. Ignore malformed data and merge duplicate SKU lines. */
export function readCart(raw: string | null): CartItem[] {
  try {
    const parsed: unknown = JSON.parse(raw || "null");
    if (!parsed || typeof parsed !== "object" || !("version" in parsed) || parsed.version !== 1 ||
        !("items" in parsed) || !Array.isArray(parsed.items)) return [];
    const merged = new Map<string, CartItem>();
    // Retain recoverable legacy lines rather than silently deleting them at the checkout cap.
    for (const value of parsed.items.slice(0, 1000)) {
      if (!value || typeof value.productId !== "string" || !value.productId || value.productId.length > 150 ||
          typeof value.sku !== "string" || !value.sku || value.sku.length > 150 || !isQuantity(value.quantity)) continue;
      const item: CartItem = { productId: value.productId, sku: value.sku, quantity: value.quantity };
      const key = cartItemKey(item);
      const previous = merged.get(key);
      if (previous) previous.quantity = Math.min(CART_MAX_QUANTITY, previous.quantity + item.quantity);
      else merged.set(key, item);
    }
    return [...merged.values()];
  } catch {
    return [];
  }
}

export function serializeCart(items: CartItem[]): string {
  return JSON.stringify({ version: 1, items });
}

export function cartQuantityLimit(variant: ProductVariant): number {
  return Math.min(availableQuantity(variant), CART_MAX_QUANTITY);
}

function findVariant(catalogue: Product[], item: Pick<CartItem, "productId" | "sku">) {
  const product = catalogue.find((entry) => entry.id === item.productId && entry.status === "published");
  const variant = product?.variants.find((entry) => entry.sku === item.sku);
  return { product, variant };
}

export function resolveCart(catalogue: Product[], items: CartItem[]): CartLine[] {
  return items.map((item) => {
    const { product, variant } = findVariant(catalogue, item);
    const limit = variant ? cartQuantityLimit(variant) : 0;
    const unitPriceLkr = variant ? sellingPrice(variant) : 0;
    const issue = !product || !variant ? "This product or option is no longer available."
      : !limit ? "This option is currently out of stock."
      : item.quantity > limit ? `Only ${limit} available. Reduce the quantity to continue.`
      : undefined;

    // Calculate in integer cents to avoid floating-point rounding across items.
    const unitCents = Math.round(unitPriceLkr * 100);
    const regularCents = variant ? Math.round(variant.regularPriceLkr * 100) : 0;
    return {
      item, product, variant, limit, issue, unitPriceLkr,
      lineTotalLkr: issue ? 0 : unitCents * item.quantity / 100,
      savingsLkr: issue ? 0 : Math.max(0, regularCents - unitCents) * item.quantity / 100,
    };
  });
}

export function cartTotals(lines: CartLine[]) {
  const tooManyLines = lines.length > CART_MAX_LINES;
  const hasUnavailableItems = lines.some((line) => Boolean(line.issue));
  return {
    itemCount: lines.reduce((sum, line) => sum + line.item.quantity, 0),
    subtotalLkr: lines.reduce((sum, line) => sum + Math.round(line.lineTotalLkr * 100), 0) / 100,
    savingsLkr: lines.reduce((sum, line) => sum + Math.round(line.savingsLkr * 100), 0) / 100,
    tooManyLines,
    hasUnavailableItems,
    hasIssues: tooManyLines || hasUnavailableItems,
  };
}

export function setCartQuantity(catalogue: Product[], items: CartItem[], item: CartItem): CartChange {
  if (!isQuantity(item.quantity)) return { items, error: "Enter a valid quantity." };
  const { variant } = findVariant(catalogue, item);
  const limit = variant ? cartQuantityLimit(variant) : 0;
  if (limit === 0) return { items, error: "This option is currently unavailable." };
  if (item.quantity > limit) return { items, error: `Only ${limit} available for this option.` };
  const exists = items.some((entry) => sameCartItem(entry, item));
  if (!exists && items.length >= CART_MAX_LINES) return { items, error: CART_LINE_LIMIT_MESSAGE };
  return { items: exists ? items.map((entry) => sameCartItem(entry, item) ? item : entry) : [...items, item] };
}

export function addCartItem(catalogue: Product[], items: CartItem[], item: CartItem): CartChange {
  if (!isQuantity(item.quantity)) return { items, error: "Enter a valid quantity." };
  const existing = items.find((entry) => sameCartItem(entry, item));
  return setCartQuantity(catalogue, items, { ...item, quantity: (existing?.quantity ?? 0) + item.quantity });
}

export function removeCartItem(items: CartItem[], item: Pick<CartItem, "productId" | "sku">): CartItem[] {
  return items.filter((entry) => !sameCartItem(entry, item));
}


/** Remove only the submitted quantities, retaining items added while checkout was in progress. */
export function consumeCartItems(items: CartItem[], submitted: CartItem[]): CartItem[] {
  const quantities = new Map(submitted.map((item) => [cartItemKey(item), item.quantity]));
  return items.flatMap((item) => {
    const quantity = item.quantity - (quantities.get(cartItemKey(item)) ?? 0);
    return quantity > 0 ? [{ ...item, quantity }] : [];
  });
}
