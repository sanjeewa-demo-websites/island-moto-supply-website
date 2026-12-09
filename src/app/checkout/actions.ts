"use server";

import { randomUUID } from "node:crypto";
import { products } from "@/lib/catalogue/products";
import { createDemoReceipt } from "@/lib/checkout/checkout";
import type { CheckoutResult } from "@/lib/checkout/checkout";

/**
 * Public demo checkout: validates a sample order, without persisting customer details,
 * reserving stock, contacting a retailer or processing money.
 */
export async function submitDemoOrder(input: unknown): Promise<CheckoutResult> {
  return createDemoReceipt(products, input, {
    reference: "DEMO-" + randomUUID().replaceAll("-", "").slice(0, 12).toUpperCase(),
    createdAt: new Date().toISOString(),
  });
}
