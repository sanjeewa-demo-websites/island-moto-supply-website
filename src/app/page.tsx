import Image from "next/image";
import { publicPageMetadata, websiteSchema } from "@/lib/seo";
import { homeTitle, homeDescription } from "@/lib/site-config";
import { JsonLd } from "@/components/json-ld";
import Link from "next/link";
import { getCatalogue, getStorefrontSettings } from "@/lib/storefront";
import { HomeCatalogue } from "@/components/home-catalogue";
import { StoreSection } from "@/components/store-section";
import styles from "./page.module.css";

export const metadata = publicPageMetadata("/", homeTitle, homeDescription);

export default async function Home() {
  const [{ categories, products }, { store }] = await Promise.all([getCatalogue(), getStorefrontSettings()]);
  return (
    <>
      <JsonLd data={websiteSchema()} />
      <section className={styles.hero} aria-labelledby="hero-title">
        <div className={styles.heroContent}>
          <p className={styles.heroCategory}>Motorcycle gear &amp; accessories</p>
          <h1 id="hero-title">Gear for<br className={styles.heroBreak} /> every ride.</h1>
          <p className={styles.intro}>
            Helmets, riding gear and everyday accessories for your daily commute,
            weekend rides and everything in between.
          </p>
          <div className={styles.heroActions}>
            <Link className={styles.primaryButton} href="/shop">
              Shop now <span aria-hidden="true">→</span>
            </Link>
            <a className={styles.secondaryButton} href="#categories">Browse categories</a>
          </div>
        </div>
        <div className={styles.heroPhoto}>
          <Image
            src="/images/store-hero.webp"
            alt="Motorcycle helmet, riding gloves and phone mount on a counter in a motorcycle accessories shop"
            fill
            preload
            sizes="(max-width: 600px) calc(100vw - 36px), (max-width: 800px) calc(100vw - 56px), (max-width: 1888px) 57vw, 1049px"
          />
        </div>
      </section>

      <HomeCatalogue categories={categories} products={products} />
      <section className={`container ${styles.shoppingInfo}`} aria-label="Shopping information">
        <Link href="/delivery-returns" className={styles.infoLink}>
          <svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M2 5h13v12H2zM15 9h4l3 5v3h-7"/><circle cx="6.5" cy="18" r="2"/><circle cx="18" cy="18" r="2"/></svg>
          <span><strong>{store.delivery}</strong><span>Delivery rates &amp; information</span></span>
          <span aria-hidden="true" className={styles.infoArrow}>→</span>
        </Link>
        <Link href="/visit-shop" className={styles.infoLink}>
          <svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l2-5h14l2 5M3 9v2a3 3 0 0 0 6 0V9m0 2a3 3 0 0 0 6 0V9m0 2a3 3 0 0 0 6 0V9M5 14v7h14v-7M10 21v-5h4v5"/></svg>
          <span><strong>{store.pickup}</strong><span>Shop location &amp; opening hours</span></span>
          <span aria-hidden="true" className={styles.infoArrow}>→</span>
        </Link>
        <Link href="/contact" className={styles.infoLink}>
          <svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5H4l1.5-3.5A8.5 8.5 0 1 1 21 11.5Z"/><path d="M9 11.5h6M9 15h3"/></svg>
          <span><strong>Need help choosing gear?</strong><span>Get in touch with the shop</span></span>
          <span aria-hidden="true" className={styles.infoArrow}>→</span>
        </Link>
      </section>
      <StoreSection store={store} />
    </>
  );
}
