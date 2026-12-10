import type { Metadata } from "next";
import { publicPageMetadata, breadcrumbSchema } from "@/lib/seo";
import { JsonLd } from "@/components/json-ld";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getCatalogue, getStorefrontSettings } from "@/lib/storefront";
import { displayVariant } from "@/lib/catalogue/pricing";
import { findProduct, publishedProducts, relatedProducts } from "@/lib/catalogue/product-details";
import { shopHref } from "@/lib/catalogue/shop-filters";
import { ProductDetails, ProductDetailView } from "@/components/product-details";
import { ProductCard } from "@/components/product-card";
import styles from "./product.module.css";

type ProductPageProps = PageProps<"/shop/[slug]">;

export async function generateStaticParams() {
  const { products } = await getCatalogue();
  const paths = publishedProducts(products).map((product) => ({ slug: product.slug }));
  // Cache Components needs at least one sample path. This reserved slug cannot
  // match a validated product and is handled by ProductContent's notFound().
  return paths.length ? paths : [{ slug: "__empty-catalogue__" }];
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const { products } = await getCatalogue();
  const product = findProduct(products, slug);
  if (!product) return { title: "Product not found", robots: { index: false, follow: false } };
  return publicPageMetadata(`/shop/${product.slug}`, product.name, product.description, product.images[0]);
}

function ProductLoading() {
  return (
    <div className={`container ${styles.page}`}>
      <p className={styles.loadingLabel} role="status">Loading product…</p>
      <div className={styles.productGrid} aria-hidden="true">
        <div className={`${styles.productIntro} ${styles.loadingSummary}`}>
          <span /><span /><span />
        </div>
        <div className={styles.gallery}><div className={styles.imageFrame} /></div>
        <div className={`${styles.summary} ${styles.loadingSummary}`}>
          <span /><span />
        </div>
      </div>
    </div>
  );
}

export default function ProductPage({ params }: ProductPageProps) {
  return (
    <Suspense fallback={<ProductLoading />}>
      <ProductContent params={params} />
    </Suspense>
  );
}

async function ProductContent({ params }: Pick<ProductPageProps, "params">) {
  const { slug } = await params;
  const [{ categories, products }, { store }] = await Promise.all([getCatalogue(), getStorefrontSettings()]);
  const product = findProduct(products, slug);
  if (!product) notFound();

  const category = categories.find((item) => item.slug === product.categorySlug);
  const related = relatedProducts(products, product);

  return (
    <div className={`container ${styles.page}`}>
      <JsonLd data={breadcrumbSchema([{ name: "Home", path: "/" }, { name: "Shop", path: "/shop" }, { name: product.name, path: `/shop/${product.slug}` }])} />
      <nav className={styles.breadcrumb} aria-label="Breadcrumb">
        <Link href="/">Home</Link><span aria-hidden="true">/</span>
        <Link href="/shop">Shop</Link><span aria-hidden="true">/</span>
        {category && <><Link href={shopHref({ category: category.slug })}>{category.name}</Link><span aria-hidden="true">/</span></>}
        <span aria-current="page">{product.name}</span>
      </nav>

      <Suspense fallback={<ProductDetailView product={product} variant={displayVariant(product)} category={category} store={store} pending />}>
        <ProductDetails product={product} category={category} store={store} />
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
