import { publicPageMetadata } from "@/lib/seo";
import Link from "next/link";
import { formatPrice } from "@/lib/catalogue/pricing";
import { getStorefrontSettings } from "@/lib/storefront";
import { DemoNotice, InfoPage, SupportActions } from "@/components/support/info-page";
import styles from "@/components/support/support.module.css";

export const metadata = publicPageMetadata("/delivery-returns", "Delivery & returns",
  "Review sample delivery rates for Sri Lanka, store pickup, payment options and the example exchange process at Island Moto Supply.");

export default async function DeliveryReturnsPage() {
  const { store, deliveryPolicy, exchangePolicy } = await getStorefrontSettings();
  return (
    <InfoPage title="Delivery & returns" intro="Know the delivery costs, collection options and sample exchange process before you order.">
      <DemoNotice>These are illustrative delivery estimates and store policies, not a promise of fulfilment or a live returns policy. No real orders or returns will be processed.</DemoNotice>
      <div className={styles.policyGrid}>
        <section className={styles.prose} aria-labelledby="delivery-heading">
          <h2 id="delivery-heading">Islandwide delivery</h2>
          <p>Choose your district and enter your address at checkout. The sample delivery charge will be included in your total before you complete the order.</p>
          <table className={styles.rateTable}>
            <caption className="srOnly">Sample delivery rates and estimates</caption>
            <thead><tr><th scope="col">Area</th><th scope="col">Fee</th><th scope="col">Estimate</th></tr></thead>
            <tbody>
              <tr><th scope="row">{deliveryPolicy.localDistricts.join(" & ")}</th><td>{formatPrice(deliveryPolicy.localFeeLkr)}</td><td>{deliveryPolicy.localEstimate}</td></tr>
              <tr><th scope="row">Other districts</th><td>{formatPrice(deliveryPolicy.otherFeeLkr)}</td><td>{deliveryPolicy.otherEstimate}</td></tr>
              <tr><th scope="row">Store pickup</th><td>Free</td><td>By arrangement</td></tr>
            </tbody>
          </table>
          <p>These estimates are examples after dispatch. A live retailer would confirm the actual delivery schedule and availability.</p>
        </section>
        <aside className={styles.storeDetails} aria-labelledby="collection">
          <h2 id="collection">Store pickup</h2>
          <div className={styles.prose}><p>Prefer to collect your order? Select store pickup at checkout for no delivery fee.</p><p>Sample location: {store.location}.</p><Link href="/visit-shop">View sample store details</Link></div>
          <div className={styles.prose}><h3>Payment options</h3><p>Cash on delivery for delivery orders, pay at the store for pickup, or simulated bank transfer. No payment is taken on this website.</p></div>
        </aside>
      </div>
      <section className={`${styles.block} ${styles.prose}`} aria-labelledby="returns-heading">
        <h2 id="returns-heading">Returns & exchanges</h2>
        <p>Example process: request an exchange within {exchangePolicy.requestWindowDays} days of receiving the item, with your order reference and a description of the issue. The retailer would review eligibility and the item’s condition before arranging next steps.</p>
        <div className={styles.cards}>
          <article className={styles.card}><h3>Wrong size or option</h3><p>Keep the product, packaging and accessories together. Contact the store to discuss an exchange and available alternatives.</p></article>
          <article className={styles.card}><h3>Damaged or incorrect item</h3><p>Describe what arrived and keep the order reference. A real retailer would advise on inspection, replacement or another appropriate resolution.</p></article>
          <article className={styles.card}><h3>Before returning an item</h3><p>Do not send a parcel to the sample shop location. The actual return address and conditions must be confirmed by the merchant.</p></article>
        </div>
        <p>Any real return, refund, warranty or exchange terms would need the merchant’s approval before this storefront goes live.</p>
      </section>
      <SupportActions heading="Questions about delivery or returns?" description="Try the demo enquiry form or browse the frequently asked questions." />
    </InfoPage>
  );
}
