"use client";

import { useState } from "react";
import Link from "next/link";
import type { Category } from "@/lib/catalogue/types";
import { Brand } from "./brand";
import styles from "./site-header.module.css";

interface SiteHeaderProps {
  categories: Category[];
}

export function SiteHeader({ categories }: SiteHeaderProps) {
  const [panel, setPanel] = useState<"menu" | "search" | null>(null);
  const [query, setQuery] = useState("");
  const searchTerm = query.trim().toLowerCase();
  const matches = categories.filter((category) =>
    [category.name, category.description, ...category.subcategories]
      .join(" ")
      .toLowerCase()
      .includes(searchTerm),
  );

  function closePanel() {
    setPanel(null);
    setQuery("");
  }

  function togglePanel(nextPanel: "menu" | "search") {
    if (panel === nextPanel) {
      closePanel();
    } else {
      setPanel(nextPanel);
      setQuery("");
    }
  }

  return (
    <header className={styles.header} onKeyDown={(event) => {
      if (event.key === "Escape") closePanel();
    }}>
      <div className={styles.announcement}>
        <div className="container">
          <span>Motorcycle gear &amp; accessories</span>
          <span>Islandwide delivery · Sri Lanka</span>
        </div>
      </div>
      <div className={`container ${styles.navigation}`}>
        <Brand />
        <nav className={styles.desktopNav} aria-label="Main navigation">
          <Link className={styles.shopLink} href="/#categories" onClick={closePanel}>Shop all</Link>
          {categories.map((category) => (
            <Link key={category.slug} href={`/#${category.slug}`} onClick={closePanel}>
              {category.navigationLabel}
            </Link>
          ))}
          <Link href="/#offers" onClick={closePanel}>Offers</Link>
          <Link href="/#store-info" onClick={closePanel}>Visit shop</Link>
        </nav>
        <div className={styles.actions}>
          <button
            type="button"
            className={styles.iconButton}
            aria-label="Search categories"
            aria-expanded={panel === "search"}
            aria-controls="category-search"
            onClick={() => togglePanel("search")}
          >
            <span className={styles.searchIcon} aria-hidden="true" />
          </button>
          <button
            type="button"
            className={`${styles.iconButton} ${styles.menuButton}`}
            aria-label={panel === "menu" ? "Close menu" : "Open menu"}
            aria-expanded={panel === "menu"}
            aria-controls="mobile-navigation"
            onClick={() => togglePanel("menu")}
          >
            <span className={styles.menuIcon} data-open={panel === "menu"} aria-hidden="true"><span/><span/><span/></span>
          </button>
        </div>
      </div>
      <div id="mobile-navigation" className={styles.mobilePanel} hidden={panel !== "menu"}>
        <nav className="container" aria-label="Mobile navigation">
          <Link href="/#categories" onClick={closePanel}>Shop all <span aria-hidden="true">→</span></Link>
          {categories.map((category) => (
            <Link key={category.slug} href={`/#${category.slug}`} onClick={closePanel}>
              {category.navigationLabel} <span aria-hidden="true">→</span>
            </Link>
          ))}
          <Link href="/#offers" onClick={closePanel}>Offers <span aria-hidden="true">→</span></Link>
          <Link href="/#store-info" onClick={closePanel}>Visit shop <span aria-hidden="true">→</span></Link>
        </nav>
      </div>
      <div id="category-search" className={styles.searchPanel} hidden={panel !== "search"}>
        <div className="container">
          <label htmlFor="category-query">Search the product categories</label>
          {panel === "search" && (
            <>
              <input
                id="category-query"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="e.g. helmets, gloves, phone mounts"
              />
              <div className={styles.searchResults} aria-live="polite">
                {matches.length ? matches.map((category) => (
                  <Link key={category.slug} href={`/#${category.slug}`} onClick={closePanel}>
                    {category.name} <span aria-hidden="true">→</span>
                  </Link>
                )) : <p>No matching categories. Try another search.</p>}
              </div>
              <button className={styles.closeSearch} type="button" onClick={closePanel}>Close search</button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
