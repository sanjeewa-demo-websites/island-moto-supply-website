"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { useCart } from "./cart-provider";
import { formatPrice, variantLabel } from "@/lib/catalogue/pricing";
import { CART_LINE_LIMIT_MESSAGE, cartItemKey, readCart, serializeCart } from "@/lib/cart/cart";
import { getCartSnapshot } from "@/lib/cart/storage";
import { deliveryFeeLkr, districts, emptyCheckout, fulfilments, orderTotalLkr, paymentOptions, payments, validateCheckout } from "@/lib/checkout/checkout";
import type { CheckoutErrors, CheckoutForm, Fulfilment } from "@/lib/checkout/checkout";
import { saveReceipt } from "@/lib/checkout/receipt-storage";
import { submitDemoOrder } from "@/app/checkout/actions";
import type { StorefrontSettings } from "@/lib/storefront-types";
import styles from "@/app/checkout/checkout.module.css";

type TextKey = "name" | "phone" | "email" | "address" | "city" | "notes";

function TextField({ field, label, form, errors, onChange, type = "text", placeholder, maxLength, optional, wide, multiline }: {
  field: TextKey; label: string; form: CheckoutForm; errors: CheckoutErrors;
  onChange: (field: keyof CheckoutForm, value: string) => void;
  type?: string; placeholder?: string;
  maxLength: number; optional?: boolean; wide?: boolean; multiline?: boolean;
}) {
  const id = `checkout-${field}`;
  const attributes = {
    id, name: field, value: form[field], onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChange(field, event.target.value),
    required: !optional, maxLength, autoComplete: "off", placeholder,
    "aria-invalid": Boolean(errors[field]), "aria-describedby": errors[field] ? `${id}-error` : undefined,
  };
  return (
    <div className={`${styles.field} ${wide ? styles.wide : ""}`}>
      <label htmlFor={id}>{label} {optional && <small>(optional)</small>}</label>
      {multiline ? <textarea {...attributes} rows={3} /> : <input {...attributes} type={type} />}
      {errors[field] && <p id={`${id}-error`} className={styles.fieldError}>{errors[field]}</p>}
    </div>
  );
}

export function Checkout({ store, deliveryPolicy }: Pick<StorefrontSettings, "store" | "deliveryPolicy">) {
  const { ready, lines, totals, completeOrder } = useCart();
  const router = useRouter();
  const [form, setForm] = useState<CheckoutForm>(emptyCheckout);
  const [errors, setErrors] = useState<CheckoutErrors>({});
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  const lock = useRef(false);
  const errorRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (message) errorRef.current?.focus();
  }, [message, errors]);
  const fee = deliveryFeeLkr(form.fulfilment, form.district, deliveryPolicy);
  const total = fee === null ? null : orderTotalLkr(totals.subtotalLkr, fee);

  function update(field: keyof CheckoutForm, value: string) {
    setForm((previous) => ({ ...previous, [field]: value }));
    setErrors((previous) => ({ ...previous, [field]: undefined }));
    setMessage("");
  }

  function chooseFulfilment(fulfilment: Fulfilment) {
    setForm((previous) => ({
      ...previous, fulfilment,
      payment: paymentOptions(fulfilment).includes(previous.payment) ? previous.payment : paymentOptions(fulfilment)[0],
    }));
    setErrors((previous) => ({ ...previous, fulfilment: undefined, district: undefined, address: undefined, city: undefined, notes: undefined, payment: undefined }));
    setMessage("");
  }

  function showError(text: string, fieldErrors: CheckoutErrors = {}) {
    setErrors(fieldErrors);
    setMessage(text);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!ready || lock.current || totals.hasIssues || !lines.length) return;
    const checked = validateCheckout(form);
    if (Object.keys(checked.errors).length || total === null) {
      showError("Please check the highlighted fields before continuing.", checked.errors);
      return;
    }
    const items = lines.map((line) => line.item);
    if (serializeCart(items) !== serializeCart(readCart(getCartSnapshot().raw))) {
      showError("Your cart has changed. Review the updated cart and try again.");
      return;
    }
    lock.current = true;
    setPending(true);
    setMessage("");
    setErrors({});
    try {
      const result = await submitDemoOrder({ form: checked.form, items, expectedTotalLkr: total });
      if (!result.ok) {
        showError(result.message, result.errors);
        return;
      }
      saveReceipt(result.receipt);
      completeOrder(items);
      setForm(emptyCheckout);
      router.replace("/checkout/confirmation");
    } catch {
      showError("The demo order could not be completed. Your cart is still available. Please try again.");
    } finally {
      lock.current = false;
      setPending(false);
    }
  }

  if (!ready || (pending && !lines.length)) return <p role="status" className={styles.loading}>Preparing your checkout…</p>;
  if (!lines.length || totals.hasIssues) return (
    <div className={styles.empty}>
      <h2>{!lines.length ? "Your cart is empty" : "Your cart needs attention"}</h2>
      <p>{!lines.length ? "Add some gear before starting checkout." : totals.tooManyLines ? CART_LINE_LIMIT_MESSAGE : "Update unavailable items or quantities before proceeding."}</p>
      <Link className={styles.primary} href={!lines.length ? "/shop" : "/cart"}>{!lines.length ? "Browse the shop" : "Return to cart"} <span aria-hidden="true">→</span></Link>
    </div>
  );

  return (
    <>
      <div className={styles.demoNotice}><strong>Demo checkout</strong><p>Use fictional sample contact details, not your own personal information. No real order, payment or delivery will be arranged. The demo does not store contact details.</p></div>
      <form className={styles.grid} onSubmit={submit} noValidate autoComplete="off">
        <div className={styles.summaryPreview}>
          <div>
            <span>{total === null ? "Subtotal (delivery not included)" : "Order total"}</span>
            <strong>{formatPrice(total ?? totals.subtotalLkr)}</strong>
          </div>
          <a href="#checkout-order-summary">View order summary <span aria-hidden="true">↓</span></a>
        </div>
        <div className={styles.formColumn}>
          {message && <div className={styles.errorSummary} ref={errorRef} tabIndex={-1} role="alert">
            <strong>{message}</strong>
            {Object.values(errors).some(Boolean) && <ul>{(Object.entries(errors) as [keyof CheckoutForm, string][]).filter(([, value]) => value).map(([key, value]) => <li key={key}><a href={`#checkout-${key}`}>{value}</a></li>)}</ul>}
          </div>}
          <fieldset className={styles.section} disabled={pending}>
            <legend><span className={styles.number}>1</span> Contact details</legend>
            <p className={styles.sectionHint}>Required unless marked optional.</p>
            <div className={styles.fields}>
              <TextField field="name" label="Full name" maxLength={100} placeholder="e.g. Demo Rider" form={form} errors={errors} onChange={update} wide />
              <TextField field="phone" label="Phone number" type="tel" maxLength={30} placeholder="077 123 4567" form={form} errors={errors} onChange={update} />
              <TextField field="email" label="Email address" type="email" maxLength={150} placeholder="name@example.com" form={form} errors={errors} onChange={update} optional />
            </div>
          </fieldset>
          <fieldset id="checkout-fulfilment" className={styles.section} disabled={pending}>
            <legend><span className={styles.number}>2</span> Fulfilment</legend>
            <div className={styles.choices}>
              {(["delivery", "pickup"] as const).map((method) => (
                <label className={styles.choice} key={method}>
                  <input type="radio" name="fulfilment" id={`checkout-fulfilment-${method}`} value={method} checked={form.fulfilment === method} onChange={() => chooseFulfilment(method)} />
                  <span><strong>{fulfilments[method]}</strong><small>{method === "delivery" ? "Islandwide · Sample delivery rates" : store.location}</small></span>
                  <span className={styles.choiceCost}>{method === "pickup" ? "Free" : fee !== null && form.fulfilment === "delivery" ? formatPrice(fee) : `From ${formatPrice(Math.min(deliveryPolicy.localFeeLkr, deliveryPolicy.otherFeeLkr))}`}</span>
                </label>
              ))}
            </div>
            {form.fulfilment === "delivery" ? <div className={styles.fields}>
              <div className={styles.field}>
                <label htmlFor="checkout-district">District</label>
                <select name="district" id="checkout-district" required value={form.district}
                  onChange={(event) => update("district", event.target.value)}
                  aria-invalid={Boolean(errors.district)} aria-describedby={errors.district ? "checkout-district-error" : undefined}>
                  <option value="">Choose district</option>
                  {districts.map((district) => <option key={district} value={district}>{district}</option>)}
                </select>
                {errors.district && <p id="checkout-district-error" className={styles.fieldError}>{errors.district}</p>}
              </div>
              <TextField field="city" label="Town / city" maxLength={100} placeholder="e.g. Nugegoda" form={form} errors={errors} onChange={update} />
              <TextField field="address" label="Street address" maxLength={250} placeholder="House number and street" form={form} errors={errors} onChange={update} wide multiline />
              <TextField field="notes" label="Delivery notes" maxLength={300} placeholder="Landmark or delivery instructions" form={form} errors={errors} onChange={update} wide optional />
              <p className={styles.rateNote}>Sample rates: {deliveryPolicy.localDistricts.join(" and ")} {formatPrice(deliveryPolicy.localFeeLkr)}; other districts {formatPrice(deliveryPolicy.otherFeeLkr)}.</p>
            </div> : <div className={styles.pickupInfo}>
              <strong>{store.name}</strong>
              <p>{store.location}</p>
              <p>{store.hours.map(({ days, time }) => `${days}, ${time}`).join(" · ")}</p>
              <p>Sample pickup location. No collection will be arranged for a demo order.</p>
            </div>}
          </fieldset>
          <fieldset id="checkout-payment" className={styles.section} disabled={pending}>
            <legend><span className={styles.number}>3</span> Payment method</legend>
            <div className={styles.choices}>
              {paymentOptions(form.fulfilment).map((method) => (
                <label key={method} className={styles.choice}>
                  <input type="radio" name="payment" id={`checkout-payment-${method}`} value={method} checked={form.payment === method} onChange={() => update("payment", method)} />
                  <span><strong>{payments[method]}</strong><small>{method === "cod" ? "Pay on delivery in a real store" : method === "collection" ? "Pay when collecting in a real store" : "Simulate a transfer; no bank details or funds required"}</small></span>
                </label>
              ))}
            </div>
            {errors.payment && <p className={styles.fieldError}>{errors.payment}</p>}
          </fieldset>
        </div>
        <aside className={styles.summary} aria-labelledby="checkout-order-summary">
          <div className={styles.summaryHeading}><h2 id="checkout-order-summary" tabIndex={-1}>Order summary</h2><Link href="/cart">Edit cart</Link></div>
          <ul className={styles.items}>
            {lines.map((line) => {
              const photo = line.variant?.image ?? line.product?.images[0];
              return <li key={cartItemKey(line.item)} className={styles.item}>
                <div className={styles.photo}>{photo && <Image src={photo.src} alt="" fill sizes="64px" />}</div>
                <div><strong>{line.product?.name}</strong><p>{line.variant && variantLabel(line.variant)} · Qty {line.item.quantity}</p></div>
                <strong className={styles.linePrice}>{formatPrice(line.lineTotalLkr)}</strong>
              </li>;
            })}
          </ul>
          <dl className={styles.totals} aria-live="polite" aria-atomic="true">
            <div><dt>Subtotal</dt><dd>{formatPrice(totals.subtotalLkr)}</dd></div>
            {totals.savingsLkr > 0 && <div className={styles.savings}><dt>Savings included</dt><dd>{formatPrice(totals.savingsLkr)}</dd></div>}
            <div><dt>{form.fulfilment === "pickup" ? "Store pickup" : "Delivery"}</dt><dd>{fee === null ? "Select district" : fee === 0 ? "Free" : formatPrice(fee)}</dd></div>
            <div className={styles.grandTotal}><dt>Total</dt><dd>{total === null ? "Pending delivery" : formatPrice(total)}</dd></div>
          </dl>
          <button type="submit" className={styles.primary} disabled={pending} aria-busy={pending}>{pending ? "Validating order…" : "Place demo order"} {pending ? <span className="pendingIndicator" aria-hidden="true" /> : <span aria-hidden="true">→</span>}</button>
          <p className={styles.note}>This is a demonstration only. No payment is collected.</p>
          <Link className={styles.policyLink} href="/delivery-returns">Delivery &amp; returns</Link>
        </aside>
      </form>
    </>
  );
}
