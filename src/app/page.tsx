import Image from "next/image";
import { publicPageMetadata, websiteSchema } from "@/lib/seo";
import { homeTitle, homeDescription } from "@/lib/site-config";
import { JsonLd } from "@/components/json-ld";
import Link from "next/link";
import { shopHref } from "@/lib/catalogue/shop-filters";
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
      <section className={`container ${styles.hero}`} aria-labelledby="hero-title">
        <div className={styles.heroContent}>
          <p className={styles.heroCategory}>Motorcycle gear &amp; accessories</p>
          <h1 id="hero-title">Gear for<br className={styles.heroBreak} /> every ride.</h1>
          <p className={styles.intro}>
            From the daily commute to the weekend ride, find helmets, riding gear
            and accessories for you and your bike.
          </p>
          <div className={styles.heroActions}>
            <a className={styles.primaryButton} href="#categories">
              Shop by category <span aria-hidden="true">→</span>
            </a>
            <Link className={styles.secondaryButton} href={shopHref({ category: "bike-accessories" })}>Explore accessories</Link>
          </div>
        </div>
        <div className={styles.heroPhoto}>
          <Image
            src="/images/store-hero.webp"
            alt="Motorcycle helmet, riding gloves and phone mount on a counter in a motorcycle accessories shop"
            fill
            preload
            sizes="(max-width: 600px) calc(100vw - 36px), (max-width: 800px) calc(100vw - 56px), (max-width: 1400px) 54vw, 750px"
          />
        </div>
      </section>

      <HomeCatalogue categories={categories} products={products} />
      <StoreSection store={store} />
    </>
  );
}
