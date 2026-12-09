import Link from "next/link";
import { shopHref } from "@/lib/catalogue/shop-filters";
import { Brand } from "./brand";
import type { Category } from "@/lib/catalogue/types";
import type { StoreDetails } from "@/lib/storefront-types";
import styles from "./site-footer.module.css";

export function SiteFooter({ categories, store }: { categories: Category[]; store: StoreDetails }) {
  return (
    <footer className={styles.footer}>
      <div className="container">
        <div className={styles.columns}>
          <div className={styles.brandColumn}>
            <Brand />
            <p>Motorcycle helmets, riding gear and accessories for everyday riders in Sri Lanka.</p>
            <p>{store.location} · Sample store</p>
          </div>
          <div>
            <h2>Shop</h2>
            <ul>
              {categories.map((category) => (
                <li key={category.slug}><Link href={shopHref({ category: category.slug })}>{category.name}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h2>Explore</h2>
            <ul>
              <li><Link href="/#featured-products">Featured products</Link></li>
              <li><Link href="/offers">Current offers</Link></li>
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
