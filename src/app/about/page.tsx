import { publicPageMetadata } from "@/lib/seo";
import Image from "next/image";
import Link from "next/link";
import { getCatalogue } from "@/lib/storefront";
import { shopHref } from "@/lib/catalogue/shop-filters";
import { DemoNotice, InfoPage, SupportActions } from "@/components/support/info-page";
import styles from "@/components/support/support.module.css";

export const metadata = publicPageMetadata("/about", "About us",
  "Explore the Island Moto Supply concept: everyday motorcycle gear, accessories and a straightforward shopping experience for Sri Lankan riders.");

export default async function AboutPage() {
  const { categories } = await getCatalogue();
  return (
    <InfoPage title="About us" intro="Practical gear for the way you ride.">
      <div className={styles.split}>
        <section className={styles.prose}>
          <h2>For everyday riders in Sri Lanka</h2>
          <p>Island Moto Supply brings motorcycle helmets, riding gear, bike accessories and care essentials together in one simple shop. Whether you ride to work, make short trips around town or spend weekends on the road, finding the right gear should be straightforward.</p>
          <p>Explore products by category, compare listed sizes and specifications, and choose the option that suits your bike and your budget. The store concept combines an online catalogue with in-person shopping and pickup.</p>
          <div className={styles.buttons}><Link className={styles.primary} href="/shop">Shop all gear <span aria-hidden="true">→</span></Link><Link className={styles.secondary} href="/visit-shop">Visit the shop</Link></div>
        </section>
        <div className={styles.photo}>
          <Image src="/images/store-hero.webp" alt="Helmet, gloves and motorcycle phone mount on a shop counter" fill sizes="(max-width: 600px) calc(100vw - 36px), (max-width: 760px) calc(100vw - 56px), (max-width: 1400px) 45vw, 626px" />
        </div>
      </div>
      <section className={styles.block} aria-labelledby="approach">
        <h2 id="approach" className={styles.sectionTitle}>What makes shopping easier</h2>
        <div className={styles.cards}>
          <article className={styles.card}><h3>Clear product information</h3><p>Compare prices, available options and product specifications before adding anything to your cart.</p></article>
          <article className={styles.card}><h3>Gear for you and your bike</h3><p>Find everything from everyday riding essentials to mounts, mirrors, covers and bike care.</p></article>
          <article className={styles.card}><h3>Flexible collection</h3><p>Choose islandwide delivery or store pickup in the sample checkout, with the cost shown before you place a demo order.</p></article>
        </div>
      </section>
      <section className={styles.block} aria-labelledby="range">
        <h2 id="range" className={styles.sectionTitle}>Explore the range</h2>
        <div className={styles.categoryGrid}>
          {categories.map((category) => <Link key={category.slug} href={shopHref({ category: category.slug })} className={styles.category}>
            <div className={styles.categoryPhoto}><Image src={category.image.src} alt="" fill sizes="(max-width: 900px) 46vw, (max-width: 1400px) 23vw, 318px" /></div>
            <span className={styles.categoryLabel}>{category.name}<span aria-hidden="true">→</span></span>
          </Link>)}
        </div>
      </section>
      <div className={styles.block}><DemoNotice>Island Moto Supply is an illustrative retail business. The products, shop imagery and business details are examples, not a live shop or verified brand stock.</DemoNotice></div>
      <SupportActions heading="Need help choosing gear?" description="Find answers about product options, compatibility and shopping." />
    </InfoPage>
  );
}
