import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { categories } from "@/lib/catalogue/categories";
import { products } from "@/lib/catalogue/products";
import { displayVariant } from "@/lib/catalogue/pricing";
import { findProduct, publishedProducts, relatedProducts } from "@/lib/catalogue/product-details";
import { shopHref } from "@/lib/catalogue/shop-filters";
import { ProductDetails, ProductDetailView } from "@/components/product-details";
import { ProductCard } from "@/components/product-card";
import styles from "./product.module.css";

type ProductPageProps = PageProps<"/shop/[slug]">;

export function generateStaticParams() {
  return publishedProducts(products).map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = findProduct(products, slug);
  if (!product) return { title: "Product not found" };
  return { title: product.name, description: product.description };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = findProduct(products, slug);
  if (!product) notFound();

  const category = categories.find((item) => item.slug === product.categorySlug);
  const related = relatedProducts(products, product);

  return (
    <div className={`container ${styles.page}`}>
      <nav className={styles.breadcrumb} aria-label="Breadcrumb">
        <Link href="/">Home</Link><span aria-hidden="true">/</span>
        <Link href="/shop">Shop</Link><span aria-hidden="true">/</span>
        {category && <><Link href={shopHref({ category: category.slug })}>{category.name}</Link><span aria-hidden="true">/</span></>}
        <span aria-current="page">{product.name}</span>
      </nav>

      <Suspense fallback={<ProductDetailView product={product} variant={displayVariant(product)} category={category} pending />}>
        <ProductDetails product={product} category={category} />
      </Suspense>

      {related.length > 0 && (
        <section className={styles.related} aria-labelledby={`related-${product.id}`}>
          <div className={styles.sectionHeading}>
            <h2 id={`related-${product.id}`}>You may also like</h2>
            <Link href={shopHref({ category: category?.slug })}>Explore more gear <span aria-hidden="true">→</span></Link>
          </div>
          <div className={styles.relatedGrid}>
            {related.map((item) => (
              <ProductCard key={item.id} product={item}
                categoryName={categories.find((entry) => entry.slug === item.categorySlug)?.name ?? item.subcategory ?? ""} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
