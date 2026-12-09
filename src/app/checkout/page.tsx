import type { Metadata } from "next";
import Link from "next/link";
import { getStorefrontSettings } from "@/lib/storefront";
import { Checkout } from "@/components/checkout";
import styles from "./checkout.module.css";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Review your order and choose home delivery or store pickup.",
  robots: { index: false, follow: true },
};

export default async function CheckoutPage() {
  const { store, deliveryPolicy } = await getStorefrontSettings();
  return (
    <div className={`container ${styles.page}`}>
      <nav aria-label="Breadcrumb" className={styles.breadcrumb}>
        <Link href="/">Home</Link><span aria-hidden="true">/</span><Link href="/cart">Cart</Link>
        <span aria-hidden="true">/</span><span aria-current="page">Checkout</span>
      </nav>
      <h1 className={styles.heading}>Checkout</h1>
      <p className={styles.subtitle}>Enter your details and choose how to receive your gear.</p>
      <Checkout store={store} deliveryPolicy={deliveryPolicy} />
    </div>
  );
}
