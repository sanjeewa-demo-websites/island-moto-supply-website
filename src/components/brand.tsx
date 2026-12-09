import Link from "next/link";
import styles from "./site-header.module.css";

export function Brand({ onNavigate }: { onNavigate?: () => void } = {}) {
  return (
    <Link className={styles.brand} href="/" onNavigate={onNavigate}>
      <span className={styles.brandMark} aria-hidden="true">
        <span />
        <span />
      </span>
      <span className={styles.wordmark}>
        <span>ISLAND <span className={styles.moto}>MOTO</span></span>
        <span className={styles.supply}>SUPPLY</span>
      </span>
    </Link>
  );
}
