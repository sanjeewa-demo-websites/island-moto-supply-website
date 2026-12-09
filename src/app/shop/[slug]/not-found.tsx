import Link from "next/link";
import styles from "./product.module.css";

export default function ProductNotFound() {
  return (
    <div className={`container ${styles.notFound}`}>
      <p className={styles.eyebrow}>Product unavailable</p>
      <h1>We couldn’t find that product.</h1>
      <p>It may have been removed from the catalogue. Browse our other helmets, accessories and riding gear.</p>
      <Link href="/shop" className={styles.primaryLink}>Browse the shop <span aria-hidden="true">→</span></Link>
    </div>
  );
}
