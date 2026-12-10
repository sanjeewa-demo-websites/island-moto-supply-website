"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { CART_LINE_LIMIT_MESSAGE, cartItemKey } from "@/lib/cart/cart";
import type { CartLine } from "@/lib/cart/cart";
import { formatPrice, variantLabel } from "@/lib/catalogue/pricing";
import { productHref } from "@/lib/catalogue/product-details";
import { useCart } from "./cart-provider";
import { QuantityStepper } from "./quantity-stepper";
import styles from "@/app/cart/cart.module.css";

function CartRow({ line }: { line: CartLine }) {
  const { item, product, variant, issue, limit, unitPriceLkr, lineTotalLkr, savingsLkr } = line;
  const { setQuantity, removeItem } = useCart();
  const [error, setError] = useState("");
  const name = product?.name ?? "Unavailable product";
  const option = variant ? variantLabel(variant) : "Unavailable option";
  const image = variant?.image ?? product?.images[0];
  const href = product && variant ? productHref(product, item.sku) : undefined;

  function update(quantity: number) {
    setError(setQuantity({ ...item, quantity }) ?? "");
  }

  return (
    <li className={styles.item}>
      <div className={styles.photo}>
        {image ? <Image src={image.src} alt="" fill sizes="112px" /> : <span aria-hidden="true">No image</span>}
      </div>
      <div className={styles.itemInfo}>
        <h2>{href ? <Link href={href}>{name}</Link> : name}</h2>
        <p className={styles.option}>{option}</p>
        <p className={styles.sku}>SKU: {item.sku}</p>
        {variant && <p className={styles.unitPrice}>{formatPrice(unitPriceLkr)} each {variant.regularPriceLkr > unitPriceLkr && <s>{formatPrice(variant.regularPriceLkr)}</s>}</p>}
        <button className={styles.remove} type="button" aria-label={`Remove ${name}, ${option}, ${item.sku}`} onClick={() => removeItem(item)}>
          <svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 10v6M14 10v6" /></svg>
          Remove
        </button>
      </div>
      <div className={styles.quantity}>
        <span className={styles.mobileLabel}>Quantity</span>
        <QuantityStepper quantity={item.quantity} max={limit} disabled={Boolean(issue)} label={`quantity for ${name}, ${option}, ${item.sku}`} onChange={update} />
      </div>
      <div className={styles.lineTotal}>
        <span className={styles.mobileLabel}>Total</span>
        {issue ? <span className={styles.excluded}>Not included</span> : <>
          <strong>{formatPrice(lineTotalLkr)}</strong>
          {savingsLkr > 0 && <small>Save {formatPrice(savingsLkr)}</small>}
        </>}
      </div>
      {(issue || error) && <div className={styles.issue} role="status">
        <p>{error || issue}</p>
        {issue && limit > 0 && <button type="button" onClick={() => update(limit)}>Set quantity to {limit}</button>}
      </div>}
    </li>
  );
}

export function ShoppingCart() {
  const { ready, lines, totals, persistent } = useCart();
  if (!ready) return <p className={styles.loading} role="status">Loading your cart…</p>;

  if (!lines.length) return (
    <div className={styles.empty}>
      <div className={styles.emptyIcon}>
        <svg aria-hidden="true" width="37" height="37" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"><path d="M3 3h2l2.4 12h11.8l2-8H6" /><circle cx="9" cy="20" r="1.2" /><circle cx="18" cy="20" r="1.2" /></svg>
      </div>
      <h2>Your cart is empty</h2>
      <p>Find helmets, riding gear and accessories for your next ride.</p>
      <Link href="/shop" className={styles.primaryLink}>Browse the shop <span aria-hidden="true">→</span></Link>
    </div>
  );

  return (
    <>
      <div className={styles.intro}>
        <p role="status">{totals.itemCount} {totals.itemCount === 1 ? "item" : "items"} in your cart</p>
        <Link href="/shop" className={styles.continue}><span aria-hidden="true">←</span> Continue shopping</Link>
      </div>
      {!persistent && <p className={styles.cartWarning} role="status">Browser storage is unavailable. Your cart is saved for this visit only.</p>}
      {totals.tooManyLines && <p className={styles.cartWarning} role="status">{CART_LINE_LIMIT_MESSAGE}</p>}
      {totals.hasUnavailableItems && <p className={styles.cartWarning} role="status">Some items need your attention. Update or remove them before checkout. Unavailable items are not included in the totals.</p>}
      <div className={styles.grid}>
        <section aria-label="Cart items" className={styles.itemsPanel}>
          <div className={styles.tableHeader} aria-hidden="true"><span>Product</span><span>Quantity</span><span>Total</span></div>
          <ul className={styles.items}>
            {lines.map((line) => <CartRow key={cartItemKey(line.item)} line={line} />)}
          </ul>
        </section>
        <aside className={styles.summary} aria-labelledby="order-summary">
          <h2 id="order-summary">Order summary</h2>
          <dl className={styles.totals} aria-live="polite" aria-atomic="true">
            <div><dt>Subtotal</dt><dd>{formatPrice(totals.subtotalLkr)}</dd></div>
            {totals.savingsLkr > 0 && <div className={styles.savings}><dt>Savings included</dt><dd>{formatPrice(totals.savingsLkr)}</dd></div>}
            <div><dt>Delivery</dt><dd>Calculated at checkout</dd></div>
            <div className={styles.grandTotal}><dt>Estimated total</dt><dd>{formatPrice(totals.subtotalLkr)}</dd></div>
          </dl>
          {totals.hasIssues
            ? <button type="button" className={styles.checkout} disabled>Proceed to checkout <span aria-hidden="true">→</span></button>
            : <Link href="/checkout" className={styles.checkout}>Proceed to checkout <span aria-hidden="true">→</span></Link>}
          <p className={styles.note}>{totals.hasIssues ? "Review your cart before checkout." : "Demo checkout · No actual payment is taken."}</p>
          <div className={styles.delivery}>
            <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M3 5h12v12H3zM15 9h4l2 3v5h-6M3 17h2m5 0h5"/><circle cx="7.5" cy="17.5" r="2.5"/><circle cx="18.5" cy="17.5" r="2.5"/></svg>
            <div><strong>Islandwide delivery</strong><p>Store pickup also available.</p></div>
          </div>
        </aside>
      </div>
    </>
  );
}
