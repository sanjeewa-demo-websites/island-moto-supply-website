"use client";

import Image from "next/image";
import { useState } from "react";
import { canBeOrderedOnSale } from "@/lib/catalogue/pricing";
import type { Category, Product } from "@/lib/catalogue/types";
import { ProductCard } from "./product-card";
import { ProductDialog } from "./product-dialog";
import styles from "./home-catalogue.module.css";

interface HomeCatalogueProps {
  categories: Category[];
  products: Product[];
}

export function HomeCatalogue({ categories, products }: HomeCatalogueProps) {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<{ product: Product; sku: string } | null>(null);
  const publishedProducts = products.filter((product) => product.status === "published" && product.variants.length > 0);
  const category = categories.find((item) => item.slug === selectedCategory);
  const visibleProducts = selectedCategory
    ? publishedProducts.filter((product) => product.categorySlug === selectedCategory)
    : publishedProducts.filter((product) => showAll || product.featured);
  const offers = publishedProducts.filter(canBeOrderedOnSale);

  function selectCategory(slug: string) {
    setSelectedCategory(slug);
    setShowAll(false);
    document.getElementById("featured-products")?.scrollIntoView({ block: "start" });
  }

  function clearSelection() {
    setSelectedCategory(null);
    setShowAll(false);
  }

  function openProduct(product: Product, sku: string) {
    setSelectedProduct({ product, sku });
  }

  function categoryName(product: Product): string {
    return categories.find((item) => item.slug === product.categorySlug)?.name ?? product.subcategory ?? "";
  }

  return (
    <>
      <section className={`container ${styles.section}`} id="categories" aria-labelledby="category-title">
        <div className={styles.sectionHeading}>
          <h2 id="category-title">Shop by category</h2>
        </div>
        <div className={styles.categoryGrid}>
          {categories.map((item) => (
            <article className={styles.categoryCard} key={item.slug} id={item.slug}>
              <button type="button" aria-pressed={selectedCategory === item.slug} onClick={() => selectCategory(item.slug)}>
                <span className={styles.categoryPhoto}>
                  <Image src={item.image.src} alt={item.image.alt} fill sizes="(max-width: 600px) 46vw, (max-width: 900px) 44vw, 23vw" />
                </span>
                <span className={styles.categoryContent}>
                  <span className={styles.categoryTitle}>{item.name}<span aria-hidden="true">→</span></span>
                  <span className={styles.categoryDescription}>{item.description}</span>
                </span>
              </button>
            </article>
          ))}
        </div>
      </section>

      <section id="featured-products" className={`container ${styles.featured}`} aria-labelledby="featured-title">
        <div className={styles.sectionHeading}>
          <div>
            <h2 id="featured-title">{category?.name ?? (showAll ? "All products" : "Featured products")}</h2>
            {selectedCategory && <p className={styles.resultCount} aria-live="polite">{visibleProducts.length} {visibleProducts.length === 1 ? "product" : "products"}</p>}
          </div>
          {selectedCategory || showAll ? (
            <button type="button" className={styles.sectionAction} onClick={clearSelection}>Back to featured <span aria-hidden="true">→</span></button>
          ) : (
            <button type="button" className={styles.sectionAction} onClick={() => setShowAll(true)}>View all products <span aria-hidden="true">→</span></button>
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

      <section className={styles.offers} id="offers" aria-labelledby="offers-title">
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
