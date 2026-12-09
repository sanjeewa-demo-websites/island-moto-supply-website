import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { categories } from "@/lib/catalogue/categories";
import { products } from "@/lib/catalogue/products";
import { ShopCatalogue } from "@/components/shop-catalogue";
import styles from "@/app/shop/shop.module.css";

export const metadata: Metadata = {
  title: "Special offers",
  description: "Find current savings on motorcycle helmets, riding gear, bike accessories and maintenance essentials from Island Moto Supply.",
};

export default function OffersPage() {
  return (
    <div className={styles.main}>
      <div className="container">
        <nav className={styles.breadcrumb} aria-label="Breadcrumb">
          <Link href="/">Home</Link><span aria-hidden="true">/</span><span aria-current="page">Offers</span>
        </nav>
        <section className={styles.offerIntro} aria-labelledby="offers-page-title">
          <div>
            <p className={styles.offerEyebrow}>Current savings</p>
            <h1 id="offers-page-title">Special offers</h1>
            <p>Save on selected motorcycle gear and accessories. Only products with an available discounted option are shown here.</p>
          </div>
          <Link href="/shop" className={styles.offerBrowse}>Browse all products <span aria-hidden="true">→</span></Link>
        </section>
        <Suspense fallback={<p className={styles.loading} role="status">Loading offers…</p>}>
          <ShopCatalogue categories={categories} products={products} mode="offers" />
        </Suspense>
      </div>
    </div>
  );
}
