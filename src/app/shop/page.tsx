import { publicPageMetadata } from "@/lib/seo";
import Link from "next/link";
import { Suspense } from "react";
import { getCatalogue } from "@/lib/storefront";
import { ShopCatalogue } from "@/components/shop-catalogue";
import styles from "./shop.module.css";

export const metadata = publicPageMetadata("/shop", "Shop motorcycle gear & accessories",
  "Browse helmets, riding gear, bike accessories and care essentials. Search and compare prices, offers and availability at Island Moto Supply.");

export default async function ShopPage() {
  const { categories, products } = await getCatalogue();
  return (
    <div className={styles.main}>
      <div className="container">
        <nav className={styles.breadcrumb} aria-label="Breadcrumb">
          <Link href="/">Home</Link><span aria-hidden="true">/</span><span aria-current="page">Shop</span>
        </nav>
        <div className={styles.intro}>
          <h1>Shop</h1>
          <p>Find the right gear for your ride. Browse categories, compare prices or search for something specific.</p>
        </div>
        <Suspense fallback={<p className={styles.loading} role="status">Loading products…</p>}>
          <ShopCatalogue categories={categories} products={products} />
        </Suspense>
      </div>
    </div>
  );
}
