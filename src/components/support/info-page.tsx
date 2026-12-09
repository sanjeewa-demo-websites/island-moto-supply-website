import Link from "next/link";
import type { ReactNode } from "react";
import styles from "./support.module.css";

export function InfoPage({ title, intro, children }: { title: string; intro: string; children: ReactNode }) {
  return (
    <div className={`container ${styles.page}`}>
      <nav className={styles.breadcrumb} aria-label="Breadcrumb">
        <Link href="/">Home</Link><span aria-hidden="true">/</span><span aria-current="page">{title}</span>
      </nav>
      <header className={styles.heading}>
        <h1>{title}</h1>
        <p>{intro}</p>
      </header>
      {children}
    </div>
  );
}

export function DemoNotice({ children }: { children: ReactNode }) {
  return <div className={styles.demoNotice}><strong>Demo storefront</strong><p>{children}</p></div>;
}

export function SupportActions({ heading = "Still have a question?", description = "Ask about product options, delivery or planning a visit.", primaryHref = "/contact", primaryLabel = "Contact us", secondaryHref = "/faq", secondaryLabel = "View FAQs" }: {
  heading?: string; description?: string; primaryHref?: string; primaryLabel?: string; secondaryHref?: string; secondaryLabel?: string;
}) {
  return (
    <section className={styles.supportActions}>
      <div><h2>{heading}</h2><p>{description}</p></div>
      <div className={styles.buttons}>
        <Link className={styles.primary} href={primaryHref}>{primaryLabel} <span aria-hidden="true">→</span></Link>
        <Link className={styles.secondary} href={secondaryHref}>{secondaryLabel}</Link>
      </div>
    </section>
  );
}

export function StoreHours({ hours }: { hours: { days: string; time: string }[] }) {
  return <dl className={styles.hours}>{hours.map(({ days, time }) => <div key={days}><dt>{days}</dt><dd>{time}</dd></div>)}</dl>;
}
