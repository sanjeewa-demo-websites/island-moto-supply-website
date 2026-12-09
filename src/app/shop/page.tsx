import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { categories } from "@/lib/catalogue/categories";
import { products } from "@/lib/catalogue/products";
import { ShopCatalogue } from "@/components/shop-catalogue";
import styles from "./shop.module.css";

export const metadata: Metadata = {
  title: "Shop motorcycle gear & accessories",
  description: "Browse helmets, riding gear, bike accessories and care essentials. Search and compare prices, offers and availability at Island Moto Supply.",
};

export default function ShopPage() {
  return (
    <div className={styles.main}>
      <div className="container">
        <nav className={styles.breadcrumb} aria-label="Breadcrumb">
          <Link href="/">Home</Link><span aria-hidden="true">/</span><span aria-current="page">Shop</span>
        </nav>
        <div className={styles.intro}>
          <h1>Shop</h1>
          <p>Gear for you and your bike. Find everything you need for your next ride.</p>
        </div>
        <Suspense fallback={<p className={styles.loading} role="status">Loading products…</p>}>
          <ShopCatalogue categories={categories} products={products} />
        </Suspense>
      </div>
    </div>
  );
}
