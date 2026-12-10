import { isDistrict, orderTotalLkr, paymentOptions } from "./checkout";
import type { DemoReceipt, OrderLine } from "./checkout";
import { CART_MAX_LINES, CART_MAX_QUANTITY } from "../cart/cart";
import { PRODUCT_NAME_LIMIT, VARIANT_LABEL_LIMIT } from "../catalogue/types";

const key = "island-moto-supply.demo-receipt.v1";
let memory = "";
let failed = false;
const listeners = new Set<() => void>();

export function getServerReceiptSnapshot(): null { return null; }

export function getReceiptSnapshot(): string | null {
  if (typeof window === "undefined") return null;
  if (!failed) {
    try {
      memory = window.sessionStorage.getItem(key) ?? "";
    } catch {
      failed = true;
    }
  }
  return memory;
}

export function subscribeToReceipt(listener: () => void): () => void {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

export function saveReceipt(receipt: DemoReceipt) {
  memory = JSON.stringify({ version: 1, receipt });
  if (!failed) {
    try {
      window.sessionStorage.setItem(key, memory);
    } catch {
      failed = true;
    }
  }
  listeners.forEach((listener) => listener());
}

function isMoney(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0 && value <= Number.MAX_SAFE_INTEGER / 100;
}

function validLine(value: unknown): value is OrderLine {
  if (!value || typeof value !== "object") return false;
  const line = value as Record<string, unknown>;
  return typeof line.name === "string" && line.name.length > 0 && line.name.length <= PRODUCT_NAME_LIMIT &&
    typeof line.sku === "string" && line.sku.length > 0 && line.sku.length <= 150 &&
    typeof line.option === "string" && line.option.length <= VARIANT_LABEL_LIMIT &&
    typeof line.quantity === "number" && Number.isSafeInteger(line.quantity) && line.quantity > 0 && line.quantity <= CART_MAX_QUANTITY &&
    isMoney(line.lineTotalLkr);
}

/** A browser receipt is an illustrative summary, not proof of a real order or payment. */
export function readReceipt(raw: string | null): DemoReceipt | null {
  try {
    const data = JSON.parse(raw || "null");
    if (data?.version !== 1) return null;
    const r = data.receipt;
    if (!r || typeof r.reference !== "string" || !/^DEMO-[A-F0-9]{12}$/.test(r.reference) ||
        typeof r.createdAt !== "string" || !Number.isFinite(Date.parse(r.createdAt)) ||
        (r.fulfilment !== "delivery" && r.fulfilment !== "pickup") ||
        typeof r.district !== "string" || !paymentOptions(r.fulfilment).includes(r.payment) ||
        !Array.isArray(r.items) || r.items.length === 0 || r.items.length > CART_MAX_LINES || !r.items.every(validLine) ||
        !isMoney(r.subtotalLkr) || !isMoney(r.savingsLkr) || !isMoney(r.deliveryLkr) || !isMoney(r.totalLkr) ||
        (r.fulfilment === "pickup" ? r.district !== "" || r.deliveryLkr !== 0 : !isDistrict(r.district)) ||
        r.subtotalLkr !== r.items.reduce((sum: number, line: OrderLine) => sum + Math.round(line.lineTotalLkr * 100), 0) / 100 ||
        r.totalLkr !== orderTotalLkr(r.subtotalLkr, r.deliveryLkr)) return null;
    return r as DemoReceipt;
  } catch {
    return null;
  }
}
