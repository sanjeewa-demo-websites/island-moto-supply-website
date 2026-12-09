"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { formatPrice } from "@/lib/catalogue/pricing";
import { fulfilments, payments } from "@/lib/checkout/checkout";
import { getReceiptSnapshot, getServerReceiptSnapshot, readReceipt, subscribeToReceipt } from "@/lib/checkout/receipt-storage";
import styles from "@/app/checkout/checkout.module.css";

export function OrderConfirmation() {
  const raw = useSyncExternalStore(subscribeToReceipt, getReceiptSnapshot, getServerReceiptSnapshot);
  const receipt = readReceipt(raw);

  if (raw === null) return <div className={styles.empty}><h1 className={styles.heading}>Order confirmation</h1><p role="status">Loading your demo order…</p></div>;
  if (!receipt) return <div className={styles.empty}><h1 className={styles.heading}>No recent demo order</h1><p>Complete a demo checkout to view your confirmation in this tab.</p><Link href="/shop" className={styles.primary}>Continue shopping <span aria-hidden="true">→</span></Link></div>;

  const placed = new Intl.DateTimeFormat("en-LK", {
    day: "numeric", month: "long", year: "numeric", hour: "numeric", minute: "2-digit", timeZone: "Asia/Colombo",
  }).format(new Date(receipt.createdAt));

  return (
    <div className={styles.confirmation}>
      <div className={styles.confirmationIntro}>
        <div className={styles.successIcon}><svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12 4 4L19 6" /></svg></div>
        <p className={styles.confirmEyebrow}>Checkout complete</p>
        <h1 className={styles.heading}>Demo order confirmed</h1>
        <p>Your sample order passed validation. No real order has been placed, no stock is reserved, and no payment has been taken.</p>
        <p className={styles.reference}>Reference <strong>{receipt.reference}</strong></p>
        <p className={styles.note}>{placed} · Sri Lanka time</p>
      </div>
      <div className={styles.receipt}>
        <h2>Order details</h2>
        <dl className={styles.receiptMethods}>
          <div><dt>Fulfilment</dt><dd>{fulfilments[receipt.fulfilment]}{receipt.district && ` · ${receipt.district}`}</dd></div>
          <div><dt>Payment method</dt><dd>{payments[receipt.payment]}</dd></div>
          <div><dt>Payment status</dt><dd>Not collected (demo)</dd></div>
        </dl>
        <ul className={styles.receiptItems}>
          {receipt.items.map((item, index) => <li key={`${item.sku}-${index}`}>
            <div><strong>{item.name}</strong><p>{item.option} · Qty {item.quantity}</p><p>SKU: {item.sku}</p></div>
            <strong>{formatPrice(item.lineTotalLkr)}</strong>
          </li>)}
        </ul>
        <dl className={styles.totals}>
          <div><dt>Subtotal</dt><dd>{formatPrice(receipt.subtotalLkr)}</dd></div>
          {receipt.savingsLkr > 0 && <div className={styles.savings}><dt>Savings included</dt><dd>{formatPrice(receipt.savingsLkr)}</dd></div>}
          <div><dt>{receipt.fulfilment === "pickup" ? "Store pickup" : "Delivery"}</dt><dd>{receipt.deliveryLkr === 0 ? "Free" : formatPrice(receipt.deliveryLkr)}</dd></div>
          <div className={styles.grandTotal}><dt>Demo order total</dt><dd>{formatPrice(receipt.totalLkr)}</dd></div>
        </dl>
      </div>
      <div className={styles.confirmationActions}><Link href="/shop" className={styles.primary}>Continue shopping <span aria-hidden="true">→</span></Link><Link href="/" className={styles.secondary}>Back to home</Link></div>
      <p className={styles.note}>This summary is available in this browser tab only. Contact details are not included.</p>
    </div>
  );
}
