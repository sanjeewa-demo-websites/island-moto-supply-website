import styles from "./site-header.module.css";

export function Brand() {
  return (
    <a className={styles.brand} href="#top">
      <span className={styles.brandMark} aria-hidden="true">
        <span />
        <span />
      </span>
      <span className={styles.wordmark}>
        <span>ISLAND <span className={styles.moto}>MOTO</span></span>
        <span className={styles.supply}>SUPPLY</span>
      </span>
    </a>
  );
}
