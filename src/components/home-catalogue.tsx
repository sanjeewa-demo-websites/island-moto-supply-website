"use client";

import Image from "next/image";
import Link from "next/link";
import { shopHref } from "@/lib/catalogue/shop-filters";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { canBeOrderedOnSale } from "@/lib/catalogue/pricing";
import type { Category, Product } from "@/lib/catalogue/types";
import { ProductCard } from "./product-card";
import { ProductDialog } from "./product-dialog";
import styles from "./home-catalogue.module.css";

interface HomeCatalogueProps {
  categories: Category[];
  products: Product[];
}

function subscribeToHash(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

function getHash() {
  return window.location.hash;
}

function getServerHash() {
  return "";
}

export function HomeCatalogue({ categories, products }: HomeCatalogueProps) {
  const hash = useSyncExternalStore(subscribeToHash, getHash, getServerHash);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const category = categories.find((item) => hash === `#shop-${item.slug}`);
  const selectedCategory = category?.slug;
  const showAll = hash === "#all-products";
  const [selectedProduct, setSelectedProduct] = useState<{ product: Product; sku: string } | null>(null);
  const publishedProducts = products.filter((product) => product.status === "published" && product.variants.length > 0);
  const visibleProducts = selectedCategory
    ? publishedProducts.filter((product) => product.categorySlug === selectedCategory)
    : publishedProducts.filter((product) => showAll || product.featured);
  const offers = publishedProducts.filter(canBeOrderedOnSale);

  useEffect(() => {
    if (selectedCategory || showAll || hash === "#featured-products") {
      headingRef.current?.focus({ preventScroll: true });
    }
  }, [hash, selectedCategory, showAll]);

  function openProduct(product: Product, sku: string) {
    setSelectedProduct({ product, sku });
  }

  function categoryName(product: Product): string {
    return categories.find((item) => item.slug === product.categorySlug)?.name ?? product.subcategory ?? "";
  }

  return (
    <>
      <section className={`container ${styles.section}`} id="categories" tabIndex={-1} aria-labelledby="category-title">
        <div className={styles.sectionHeading}>
          <h2 id="category-title">Shop by category</h2>
        </div>
        <div className={styles.categoryGrid}>
          {categories.map((item) => (
            <article className={styles.categoryCard} key={item.slug}>
              <Link href={shopHref({ category: item.slug })}>
                <span className={styles.categoryPhoto}>
                  <Image src={item.image.src} alt="" fill sizes="(max-width: 1050px) 46vw, (max-width: 1400px) 23vw, 317px" />
                </span>
                <span className={styles.categoryContent}>
                  <span className={styles.categoryTitle}>{item.name}<span aria-hidden="true">→</span></span>
                  <span className={styles.categoryDescription}>{item.description}</span>
                </span>
              </Link>
            </article>
          ))}
        </div>
      </section>

      <section id="featured-products" className={`container ${styles.featured}`} aria-labelledby="featured-title">
        <span id="all-products" className={styles.browseAnchor} aria-hidden="true" />
        {categories.map((item) => <span key={item.slug} id={`shop-${item.slug}`} className={styles.browseAnchor} aria-hidden="true" />)}
        <div className={styles.sectionHeading}>
          <div>
            <h2 id="featured-title" ref={headingRef} tabIndex={-1}>{category?.name ?? (showAll ? "All products" : "Featured products")}</h2>
            {(selectedCategory || showAll) && <p className={styles.resultCount} aria-live="polite">{visibleProducts.length} {visibleProducts.length === 1 ? "product" : "products"}</p>}
          </div>
          {selectedCategory || showAll ? (
            <a className={styles.sectionAction} href="#featured-products">Back to featured <span aria-hidden="true">→</span></a>
          ) : (
            <Link className={styles.sectionAction} href="/shop">View all products <span aria-hidden="true">→</span></Link>
          )}
        </div>
        {visibleProducts.length > 0 ? (
          <div className={styles.productGrid}>
            {visibleProducts.map((product) => (
              <ProductCard key={product.id} product={product} categoryName={categoryName(product)} onSelect={openProduct} />
            ))}
          </div>
        ) : <p className={styles.empty}>There are no products in this category yet.</p>}
      </section>

      <section className={styles.offers} id="offers" tabIndex={-1} aria-labelledby="offers-title">
        <div className="container">
          <div className={styles.sectionHeading}>
            <div>
              <h2 id="offers-title">Current offers</h2>
              <p className={styles.subtitle}>Save on selected riding gear and bike accessories.</p>
            </div>
          </div>
          {offers.length > 0 ? (
            <div className={styles.productGrid}>
              {offers.map((product) => (
                <ProductCard key={product.id} product={product} categoryName={categoryName(product)} onSelect={openProduct} offersOnly />
              ))}
            </div>
          ) : <p className={styles.empty}>Check back for new offers.</p>}
        </div>
      </section>

      {selectedProduct && (
        <ProductDialog key={selectedProduct.product.id} product={selectedProduct.product} initialSku={selectedProduct.sku} onClose={() => setSelectedProduct(null)} />
      )}
    </>
  );
}
