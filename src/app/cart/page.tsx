import type { Metadata } from "next";
import Link from "next/link";
import { ShoppingCart } from "@/components/shopping-cart";
import styles from "./cart.module.css";

export const metadata: Metadata = {
  title: "Shopping cart",
  description: "Review your motorcycle gear and accessories before checkout.",
  robots: { index: false, follow: true },
};

export default function CartPage() {
  return (
    <div className={`container ${styles.page}`}>
      <nav aria-label="Breadcrumb" className={styles.breadcrumb}>
        <Link href="/">Home</Link><span aria-hidden="true">/</span><span aria-current="page">Cart</span>
      </nav>
      <h1 className={styles.heading}>Your cart</h1>
      <ShoppingCart />
    </div>
  );
}
