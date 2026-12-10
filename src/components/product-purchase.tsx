"use client";

import Link from "next/link";
import { useState } from "react";
import type { ProductVariant } from "@/lib/catalogue/types";
import { cartQuantityLimit } from "@/lib/cart/cart";
import { useCart } from "./cart-provider";
import { QuantityStepper } from "./quantity-stepper";
import styles from "@/app/shop/[slug]/product.module.css";

export function ProductPurchase({ productId, variant, pending }: { productId: string; variant: ProductVariant; pending?: boolean }) {
  const { ready, lines, addItem, persistent } = useCart();
  const [requested, setRequested] = useState(1);
  const [feedback, setFeedback] = useState<{ message: string; failed: boolean; sequence: number } | null>(null);

  const limit = cartQuantityLimit(variant);
  const inCart = lines.find((line) => line.item.productId === productId && line.item.sku === variant.sku)?.item.quantity ?? 0;
  const remaining = Math.max(0, limit - inCart);
  const quantity = Math.min(requested, remaining);
  const disabled = pending || !ready || remaining === 0;

  function add() {
    if (disabled) return;
    const error = addItem({ productId, sku: variant.sku, quantity });
    setFeedback((previous) => ({
      failed: Boolean(error),
      message: error ?? `Added ${quantity} ${quantity === 1 ? "item" : "items"} to your cart.`,
      sequence: (previous?.sequence ?? 0) + 1,
    }));
    if (!error) setRequested(1);
  }

  return (
    <div className={styles.purchase}>
      {limit > 0 && <div className={styles.purchaseRow}>
        <div>
          <p className={styles.quantityLabel}>Quantity</p>
          <QuantityStepper quantity={quantity} max={remaining} disabled={disabled} label="Quantity" onChange={(value) => { setRequested(value); setFeedback(null); }} />
        </div>
        <button type="button" className={styles.addButton} disabled={disabled} onClick={add}>
          <svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M3 3h2l2.4 12h11.8l2-8H6" /><circle cx="9" cy="20" r="1.2" /><circle cx="18" cy="20" r="1.2" /></svg>
          Add to cart
        </button>
      </div>}
      {!limit && <button type="button" className={styles.addButton} disabled>Out of stock</button>}
      {ready && limit > 0 && <p className={styles.stockHint}>{inCart > 0 ? `${inCart} in your cart · ` : ""}{remaining > 0 ? `${remaining} available to add` : "Stock limit reached"}</p>}
      <div className={styles.purchaseStatus}>
        <p role="status" data-error={feedback?.failed ?? false}>
          {feedback && <span key={feedback.sequence} className={styles.purchaseMessage}>
            {!feedback.failed && <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12 4 4L19 6" /></svg>}
            {feedback.message}
          </span>}
        </p>
        {inCart > 0 && <Link href="/cart">View cart <span aria-hidden="true">→</span></Link>}
      </div>
      {ready && !persistent && <p className={styles.stockHint}>Browser storage is unavailable. Your cart is saved for this visit only.</p>}
    </div>
  );
}
