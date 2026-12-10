import Link from "next/link";
import { Brand } from "./brand";
import type { StoreDetails } from "@/lib/storefront-types";
import styles from "./site-footer.module.css";

export function SiteFooter({ store }: { store: StoreDetails }) {
  return (
    <footer className={styles.footer}>
      <div className="container">
        <div className={styles.columns}>
          <div className={styles.brandColumn}>
            <Brand />
            <p>Motorcycle helmets, riding gear and accessories for everyday riders in Sri Lanka.</p>
            <p><Link className={styles.location} href="/visit-shop">{store.location} <span aria-hidden="true">→</span></Link></p>
            <p className={styles.fulfilment}>{store.delivery} · {store.pickup}</p>
          </div>
          <div>
            <h2>Shop</h2>
            <ul>
              <li><Link href="/shop">All products</Link></li>
              <li><Link href="/#categories">Browse categories</Link></li>
              <li><Link href="/#featured-products">Featured products</Link></li>
              <li><Link href="/offers">Special offers</Link></li>
            </ul>
          </div>
          <div>
            <h2>Explore</h2>
            <ul>
              <li><Link href="/">Home</Link></li>
              <li><Link href="/about">About us</Link></li>
              <li><Link href="/visit-shop">Visit the shop</Link></li>
            </ul>
          </div>
          <div>
            <h2>Customer care</h2>
            <ul>
              <li><Link href="/contact">Contact us</Link></li>
              <li><Link href="/delivery-returns">Delivery &amp; returns</Link></li>
              <li><Link href="/faq">FAQs</Link></li>
              <li><Link href="/cart">Shopping cart</Link></li>
            </ul>
          </div>
        </div>
        <div className={styles.bottom}>
          <span>© Island Moto Supply.</span>
          <span>Demo storefront · Sample product information</span>
        </div>
      </div>
    </footer>
  );
}
