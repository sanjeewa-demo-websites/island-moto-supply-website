import { publicPageMetadata } from "@/lib/seo";
import Link from "next/link";
import { formatPrice } from "@/lib/catalogue/pricing";
import { getStorefrontSettings } from "@/lib/storefront";
import type { StorefrontSettings } from "@/lib/storefront-types";
import { DemoNotice, InfoPage, SupportActions } from "@/components/support/info-page";
import styles from "@/components/support/support.module.css";

export const metadata = publicPageMetadata("/faq", "Frequently asked questions",
  "Find answers about shopping, product options, delivery, pickup, payment and returns at the Island Moto Supply demo storefront.");

function faqGroups({ store, deliveryPolicy, exchangePolicy }: StorefrontSettings) {
  return [
  { id: "products", title: "Products & availability", questions: [
    { question: "How do I find the right gear?", answer: <>Browse the <Link href="/shop">shop</Link> by category or search for a product. Product pages show the available variants, listed specifications and prices.</> },
    { question: "How do I check whether an item is available?", answer: <>Select a product option to see its sample stock status. Out-of-stock options cannot be added to the cart. Availability is demonstration data.</> },
    { question: "How can I check size or bike compatibility?", answer: <>Review the listed size, model and compatibility information on the product page. If you need clarification, try the <Link href="/contact">product enquiry form</Link>. Confirm actual fit and specifications with a real seller before purchase.</> },
  ] },
  { id: "delivery", title: "Delivery & pickup", questions: [
    { question: "Do you deliver across Sri Lanka?", answer: <>The demo checkout supports all 25 districts. Sample delivery is {formatPrice(deliveryPolicy.localFeeLkr)} for {deliveryPolicy.localDistricts.join(" and ")}, and {formatPrice(deliveryPolicy.otherFeeLkr)} for other districts. See <Link href="/delivery-returns">delivery &amp; returns</Link> for details.</> },
    { question: "Can I collect an order from the shop?", answer: <>Yes, the demo checkout includes free store pickup in {store.location}. See the <Link href="/visit-shop">sample shop details</Link>. No actual collection is arranged.</> },
    { question: "How long does delivery take?", answer: <>The example estimates are {deliveryPolicy.localEstimate} for {deliveryPolicy.localDistricts.join(" and ")}, and {deliveryPolicy.otherEstimate} for other districts after dispatch. These are illustrative, not guaranteed delivery times.</> },
  ] },
  { id: "orders", title: "Orders & payment", questions: [
    { question: "Which payment methods are available?", answer: <>Choose cash on delivery, pay at the store for pickup, or demo bank transfer. There is no payment gateway or actual transfer in this storefront.</> },
    { question: "Do I need an account to place an order?", answer: <>No. The demo checkout works without an account. Add products to your cart, enter sample details, and choose your fulfilment and payment options.</> },
    { question: "Will my demo order be delivered?", answer: <>No. The checkout validates the sample cart and shows a demo reference number only. It does not place a real order, reserve inventory or collect payment. The latest summary is available in the current browser tab.</> },
  ] },
  { id: "returns", title: "Returns & support", questions: [
    { question: "Can I exchange an item?", answer: <>The example policy describes requesting an exchange within {exchangePolicy.requestWindowDays} days. A real retailer would confirm eligibility, conditions and next steps. Read <Link href="/delivery-returns#returns-heading">returns &amp; exchanges</Link> for the sample process.</> },
    { question: "What if I receive a damaged or incorrect item?", answer: <>A real store would review your order reference and the issue before advising on a resolution. The <Link href="/contact">demo contact form</Link> lets you try a returns-related enquiry.</> },
    { question: "How do I contact Island Moto Supply?", answer: <>Use the <Link href="/contact">demo contact form</Link> to test an enquiry. No message is sent to a real store, and verified contact channels will be added when the site is connected to a merchant.</> },
  ] },
];
}

export default async function FAQPage() {
  const groups = faqGroups(await getStorefrontSettings());
  return (
    <InfoPage title="Frequently asked questions" intro="Quick answers about products, ordering, delivery and getting help.">
      <DemoNotice>Answers explain how this sample storefront works. Actual product stock, policies and fulfilment must be confirmed by a real retailer.</DemoNotice>
      <div className={styles.faqLayout}>
        <nav className={styles.topicNav} aria-label="FAQ topics">
          <h2>On this page</h2>
          {groups.map((group) => <a key={group.id} href={`#${group.id}`}>{group.title}</a>)}
        </nav>
        <div>
          {groups.map((group) => <section className={styles.faqGroup} key={group.id} id={group.id} aria-labelledby={`${group.id}-title`}>
            <h2 id={`${group.id}-title`}>{group.title}</h2>
            {group.questions.map(({ question, answer }) => <details key={question}><summary>{question}</summary><div className={styles.answer}><p>{answer}</p></div></details>)}
          </section>)}
        </div>
      </div>
      <SupportActions primaryHref="/contact" primaryLabel="Contact us" secondaryHref="/shop" secondaryLabel="Browse the shop" />
    </InfoPage>
  );
}
