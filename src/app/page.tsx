import Image from "next/image";
import { categories } from "@/lib/catalogue/categories";
import styles from "./page.module.css";

export default function Home() {
  return (
    <main id="main-content">
      <section className={`container ${styles.hero}`} aria-labelledby="hero-title">
        <div className={styles.heroContent}>
          <p className={styles.heroCategory}>Motorcycle gear &amp; accessories</p>
          <h1 id="hero-title">Gear for<br className={styles.heroBreak} /> every ride.</h1>
          <p className={styles.intro}>
            From the daily commute to the weekend ride, find helmets, riding gear
            and accessories for you and your bike.
          </p>
          <div className={styles.heroActions}>
            <a className={styles.primaryButton} href="#categories">
              Shop by category <span aria-hidden="true">→</span>
            </a>
            <a className={styles.secondaryButton} href="#bike-accessories">Explore accessories</a>
          </div>
        </div>
        <div className={styles.heroPhoto}>
          <Image
            src="/images/store-hero.webp"
            alt="Motorcycle helmet, riding gloves and phone mount on a counter in a motorcycle accessories shop"
            fill
            preload
            sizes="(max-width: 800px) 100vw, (max-width: 1200px) 54vw, 730px"
          />
        </div>
      </section>

      <section className={`container ${styles.categories}`} id="categories" aria-labelledby="category-title">
        <div className={styles.sectionHeading}>
          <h2 id="category-title">Shop by category</h2>
          <p>Everything for you and your motorcycle.</p>
        </div>
        <div className={styles.categoryGrid}>
          {categories.map((category) => (
            <article className={styles.category} id={category.slug} key={category.slug}>
              <h3>{category.name}</h3>
              <p>{category.description}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
