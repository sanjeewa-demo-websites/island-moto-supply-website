import Link from "next/link";
import styles from "@/components/support/support.module.css";

export default function NotFound() {
  return (
    <div className={`container ${styles.page}`}>
      <div className={styles.heading}>
        <p>Page not found</p>
        <h1>We couldn’t find that page.</h1>
        <p>The page may have moved or no longer be available. You can browse the shop or return to the homepage.</p>
      </div>
      <div className={styles.buttons}>
        <Link href="/shop" className={styles.primary}>Browse the shop <span aria-hidden="true">→</span></Link>
        <Link href="/" className={styles.secondary}>Back to home</Link>
      </div>
    </div>
  );
}
