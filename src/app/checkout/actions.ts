"use server";

import { randomUUID } from "node:crypto";
import { getCatalogue, getStorefrontSettings } from "@/lib/storefront";
import { createDemoReceipt } from "@/lib/checkout/checkout";
import type { CheckoutResult } from "@/lib/checkout/checkout";

/**
 * Public demo checkout: validates a sample order, without persisting customer details,
 * reserving stock, contacting a retailer or processing money.
 */
export async function submitDemoOrder(input: unknown): Promise<CheckoutResult> {
  const [{ products }, { deliveryPolicy }] = await Promise.all([getCatalogue(), getStorefrontSettings()]);
  return createDemoReceipt(products, input, {
    reference: "DEMO-" + randomUUID().replaceAll("-", "").slice(0, 12).toUpperCase(),
    createdAt: new Date().toISOString(),
  }, deliveryPolicy);
}
