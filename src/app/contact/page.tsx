import { publicPageMetadata } from "@/lib/seo";
import Link from "next/link";
import { getStorefrontSettings } from "@/lib/storefront";
import { ContactForm } from "@/components/support/contact-form";
import { DemoNotice, InfoPage, StoreHours } from "@/components/support/info-page";
import styles from "@/components/support/support.module.css";

export const metadata = publicPageMetadata("/contact", "Contact us",
  "Try the Island Moto Supply contact form for questions about motorcycle gear, orders, delivery, exchanges and store pickup.");

export default async function ContactPage() {
  const { store } = await getStorefrontSettings();
  return (
    <InfoPage title="Contact us" intro="Have a question about a product, your order or visiting the shop?">
      <DemoNotice>Try the contact form with sample details. No messages are sent and no live contact channels are configured.</DemoNotice>
      <div className={styles.contactGrid}>
        <ContactForm />
        <aside className={styles.storeDetails} aria-labelledby="contact-help">
          <h2 id="contact-help">Shop information</h2>
          <div className={styles.prose}><h3>Shop location</h3><p>{store.location} (sample)</p><Link href="/visit-shop" className={styles.inlineLink}>View the shop information</Link></div>
          <div className={styles.prose}><h3>Sample opening hours</h3><StoreHours hours={store.hours} /></div>
          <div className={styles.prose}><h3>Need a quick answer?</h3>
            <div className={styles.helpLinks}>
              <Link href="/delivery-returns">Delivery &amp; returns <span aria-hidden="true">→</span></Link>
              <Link href="/faq">Frequently asked questions <span aria-hidden="true">→</span></Link>
            </div>
          </div>
        </aside>
      </div>
    </InfoPage>
  );
}
