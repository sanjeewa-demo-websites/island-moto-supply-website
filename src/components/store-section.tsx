import Image from "next/image";
import Link from "next/link";
import type { StoreDetails } from "@/lib/storefront-types";
import styles from "./store-section.module.css";

export function StoreSection({ store }: { store: StoreDetails }) {
  return (
    <section id="store-info" tabIndex={-1} className={`container ${styles.section}`} aria-labelledby="store-title">
      <div className={styles.photo}>
        <Image src={store.image.src} alt={store.image.alt} fill sizes="(max-width: 600px) calc(100vw - 36px), (max-width: 760px) calc(100vw - 56px), (max-width: 1400px) 50vw, 693px" />
      </div>
      <div className={styles.content}>
        <h2 id="store-title">Visit the shop</h2>
        <p>Explore helmets, riding gear and accessories in person. Take your time to compare sizes, colours and gear for your next ride.</p>
        <div className={styles.details}>
          <div>
            <h3>Store location</h3>
            <p>{store.location}</p>
          </div>
          <div>
            <h3>Opening hours</h3>
            <dl>
              {store.hours.map((entry) => (
                <div key={entry.days}><dt>{entry.days}</dt><dd>{entry.time}</dd></div>
              ))}
            </dl>
          </div>
        </div>
        <div className={styles.fulfilment}>
          <span>{store.delivery}</span>
          <span>{store.pickup}</span>
        </div>
        <Link href="/visit-shop" className={styles.visitLink}>More store information <span aria-hidden="true">→</span></Link>
        <p className={styles.demoNote}>Illustrative store information for this demo.</p>
      </div>
    </section>
  );
}
