import type { DeliveryPolicy } from "../storefront-types";
import type { Product } from "../catalogue/types";
import { cartItemKey, cartTotals, resolveCart, CART_MAX_QUANTITY, CART_MAX_LINES, CART_LINE_LIMIT_MESSAGE } from "../cart/cart";
import type { CartItem } from "../cart/cart";
import { variantLabel } from "../catalogue/pricing";

export const districts = [
  "Ampara", "Anuradhapura", "Badulla", "Batticaloa", "Colombo", "Galle", "Gampaha",
  "Hambantota", "Jaffna", "Kalutara", "Kandy", "Kegalle", "Kilinochchi", "Kurunegala",
  "Mannar", "Matale", "Matara", "Monaragala", "Mullaitivu", "Nuwara Eliya",
  "Polonnaruwa", "Puttalam", "Ratnapura", "Trincomalee", "Vavuniya",
] as const;

export const fulfilments = { delivery: "Home delivery", pickup: "Store pickup" } as const;
export const payments = {
  cod: "Cash on delivery",
  collection: "Pay at the store",
  transfer: "Bank transfer (demo)",
} as const;

export type Fulfilment = keyof typeof fulfilments;
export type PaymentMethod = keyof typeof payments;

export interface CheckoutForm {
  name: string;
  phone: string;
  email: string;
  fulfilment: Fulfilment;
  district: string;
  address: string;
  city: string;
  notes: string;
  payment: PaymentMethod;
}

export const emptyCheckout: CheckoutForm = {
  name: "", phone: "", email: "", fulfilment: "delivery", district: "",
  address: "", city: "", notes: "", payment: "cod",
};

export type CheckoutErrors = Partial<Record<keyof CheckoutForm, string>>;

export function isDistrict(value: string): boolean {
  return districts.some((district) => district === value);
}

/** Demonstration rates only; replace with the store's actual delivery rules when integrated. */
export function deliveryFeeLkr(fulfilment: Fulfilment, district: string, deliveryPolicy: DeliveryPolicy): number | null {
  if (fulfilment === "pickup") return deliveryPolicy.pickupFeeLkr;
  if (!isDistrict(district)) return null;
  return deliveryPolicy.localDistricts.includes(district) ? deliveryPolicy.localFeeLkr : deliveryPolicy.otherFeeLkr;
}

export function paymentOptions(fulfilment: Fulfilment): PaymentMethod[] {
  return fulfilment === "delivery" ? ["cod", "transfer"] : ["collection", "transfer"];
}

export function orderTotalLkr(subtotal: number, delivery: number): number {
  return (Math.round(subtotal * 100) + Math.round(delivery * 100)) / 100;
}

const fieldLimits: Record<keyof CheckoutForm, number> = {
  name: 100, phone: 30, email: 150, fulfilment: 20, district: 40,
  address: 250, city: 100, notes: 300, payment: 20,
};

export function validateCheckout(input: unknown): { form: CheckoutForm; errors: CheckoutErrors } {
  const raw = input && typeof input === "object" ? input as Record<string, unknown> : {};
  const errors: CheckoutErrors = {};
  const values = {} as Record<keyof CheckoutForm, string>;

  for (const key of Object.keys(fieldLimits) as (keyof CheckoutForm)[]) {
    const value = raw[key];
    values[key] = typeof value === "string" ? value.trim() : "";
    if (typeof value === "string" && value.length > fieldLimits[key]) errors[key] = "This value is too long.";
  }

  if (values.name.length < 2) errors.name = "Enter your full name.";
  if (!/^(?:0|\+?94)[1-9]\d{8}$/.test(values.phone.replace(/[\s()-]/g, ""))) {
    errors.phone = "Enter a valid Sri Lankan phone number, e.g. 077 123 4567.";
  }
  if (values.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) errors.email = "Enter a valid email address.";

  const fulfilment: Fulfilment = values.fulfilment === "pickup" ? "pickup" : "delivery";
  if (values.fulfilment !== "delivery" && values.fulfilment !== "pickup") errors.fulfilment = "Select a fulfilment method.";

  if (fulfilment === "delivery") {
    if (!isDistrict(values.district)) errors.district = "Choose your delivery district.";
    if (values.address.length < 3) errors.address = "Enter the street address.";
    if (values.city.length < 2) errors.city = "Enter the town or city.";
  } else {
    // Pickup does not require or retain shipping information.
    for (const key of ["district", "address", "city", "notes"] as const) {
      delete errors[key];
      values[key] = "";
    }
  }

  const payment = paymentOptions(fulfilment).find((option) => option === values.payment);
  if (!payment) errors.payment = "Select a payment method for your fulfilment option.";

  return { form: { ...values, fulfilment, payment: payment ?? paymentOptions(fulfilment)[0] }, errors };
}

export interface OrderLine {
  name: string;
  sku: string;
  option: string;
  quantity: number;
  lineTotalLkr: number;
}

export interface DemoReceipt {
  reference: string;
  createdAt: string;
  fulfilment: Fulfilment;
  district: string;
  payment: PaymentMethod;
  items: OrderLine[];
  subtotalLkr: number;
  savingsLkr: number;
  deliveryLkr: number;
  totalLkr: number;
}

export interface CheckoutRequest {
  form: CheckoutForm;
  items: CartItem[];
  expectedTotalLkr: number;
}

export type CheckoutResult =
  | { ok: true; receipt: DemoReceipt }
  | { ok: false; message: string; errors?: CheckoutErrors };

function validateItems(input: unknown): CartItem[] | null {
  if (!Array.isArray(input) || input.length < 1 || input.length > CART_MAX_LINES) return null;
  const items: CartItem[] = [];
  const seen = new Set<string>();
  for (const value of input) {
    if (!value || typeof value !== "object" ||
        typeof value.productId !== "string" || !value.productId || value.productId.length > 150 ||
        typeof value.sku !== "string" || !value.sku || value.sku.length > 150 ||
        !Number.isSafeInteger(value.quantity) || value.quantity < 1 || value.quantity > CART_MAX_QUANTITY) return null;
    const item: CartItem = { productId: value.productId, sku: value.sku, quantity: value.quantity };
    const key = cartItemKey(item);
    if (seen.has(key)) return null;
    seen.add(key);
    items.push(item);
  }
  return items;
}

/** Shared validation, always called with the server's own catalogue when submitting. */
export function createDemoReceipt(catalogue: Product[], input: unknown, identity: { reference: string; createdAt: string }, deliveryPolicy: DeliveryPolicy): CheckoutResult {
  const raw = input && typeof input === "object" ? input as Record<string, unknown> : {};
  const { form, errors } = validateCheckout(raw.form);
  if (Object.keys(errors).length) return { ok: false, message: "Please review your checkout details.", errors };
  if (Array.isArray(raw.items) && raw.items.length > CART_MAX_LINES) return { ok: false, message: CART_LINE_LIMIT_MESSAGE };
  const items = validateItems(raw.items);

  if (!items) return { ok: false, message: "Your cart is empty or contains invalid quantities. Review the cart and try again." };
  const lines = resolveCart(catalogue, items);
  const totals = cartTotals(lines);
  if (totals.hasIssues) return { ok: false, message: "Some items are no longer available in the requested quantity. Return to your cart to update them." };
  const delivery = deliveryFeeLkr(form.fulfilment, form.district, deliveryPolicy);
  if (delivery === null) return { ok: false, message: "Choose a valid delivery district." };

  const total = orderTotalLkr(totals.subtotalLkr, delivery);
  if (typeof raw.expectedTotalLkr !== "number" || raw.expectedTotalLkr !== total) {
    return { ok: false, message: "The order total has changed. Review your cart and refresh before submitting again." };
  }

  // No contact details, payment credentials or full address are included in the demo receipt.
  return {
    ok: true,
    receipt: {
      ...identity, fulfilment: form.fulfilment, district: form.district, payment: form.payment,
      items: lines.map((line) => ({
        name: line.product!.name, sku: line.item.sku, option: variantLabel(line.variant!),
        quantity: line.item.quantity, lineTotalLkr: line.lineTotalLkr,
      })),
      subtotalLkr: totals.subtotalLkr, savingsLkr: totals.savingsLkr, deliveryLkr: delivery, totalLkr: total,
    },
  };
}
