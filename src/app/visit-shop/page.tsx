import { publicPageMetadata } from "@/lib/seo";
import Image from "next/image";
import Link from "next/link";
import { getStorefrontSettings } from "@/lib/storefront";
import { DemoNotice, InfoPage, StoreHours, SupportActions } from "@/components/support/info-page";
import styles from "@/components/support/support.module.css";

export const metadata = publicPageMetadata("/visit-shop", "Visit the shop",
  "View the example Island Moto Supply shop location, opening hours and store pickup information in Sri Lanka.");

export default async function VisitShopPage() {
  const { store } = await getStorefrontSettings();
  return (
    <InfoPage title="Visit the shop" intro="Explore the range in person or choose free store pickup when ordering.">
      <DemoNotice>This is a sample shop location and schedule. There is no physical Island Moto Supply store to visit or collect demo orders from.</DemoNotice>
      <div className={styles.split}>
        <div>
          <div className={styles.photo}><Image src={store.image.src} alt={store.image.alt} fill sizes="(max-width: 600px) calc(100vw - 36px), (max-width: 760px) calc(100vw - 56px), (max-width: 1400px) 45vw, 626px" /></div>
          <p className={styles.caption}>Illustrative shop interior.</p>
        </div>
        <section className={styles.storeDetails} aria-labelledby="location">
          <h2 id="location">Store information</h2>
          <dl className={styles.detailList}><div><dt>Location</dt><dd>{store.location}</dd></div></dl>
          <div className={styles.prose}><h3>Sample opening hours</h3><StoreHours hours={store.hours} /><p>An exact address, phone number and directions can be added when the storefront is connected to a real retailer.</p></div>
          <div className={styles.buttons}><Link className={styles.primary} href="/contact">Ask about a visit <span aria-hidden="true">→</span></Link><Link className={styles.secondary} href="/shop">Browse products</Link></div>
        </section>
      </div>
      <section className={styles.block} aria-labelledby="pickup">
        <h2 id="pickup" className={styles.sectionTitle}>How store pickup works</h2>
        <div className={styles.cards}>
          <article className={styles.card}><h3>1. Choose your gear</h3><p>Browse the catalogue and select the available size, colour or option that you need.</p></article>
          <article className={styles.card}><h3>2. Select store pickup</h3><p>At checkout, choose store pickup to see the total without a delivery charge. No shipping address is required.</p></article>
          <article className={styles.card}><h3>3. Review your confirmation</h3><p>Complete the sample checkout and view the demo order reference. Actual collection would require confirmation from a live store.</p></article>
        </div>
      </section>
      <SupportActions heading="Prefer home delivery?" description="See sample district-based delivery rates and estimated times." primaryHref="/delivery-returns" primaryLabel="Delivery & returns" secondaryHref="/shop" secondaryLabel="Shop all" />
    </InfoPage>
  );
}
