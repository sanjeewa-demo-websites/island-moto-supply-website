"use client";

import { useEffect, useRef, useState } from "react";
import type { Category } from "@/lib/catalogue/types";
import { Brand } from "./brand";
import styles from "./site-header.module.css";

interface SiteHeaderProps {
  categories: Category[];
}

export function SiteHeader({ categories }: SiteHeaderProps) {
  const [panel, setPanel] = useState<"menu" | "search" | null>(null);
  const [query, setQuery] = useState("");
  const searchToggle = useRef<HTMLButtonElement>(null);
  const menuToggle = useRef<HTMLButtonElement>(null);
  const searchInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (panel === "search") searchInput.current?.focus();
  }, [panel]);

  const searchTerm = query.trim().toLowerCase();
  const matches = categories.filter((category) =>
    [category.name, category.description, ...category.subcategories]
      .join(" ")
      .toLowerCase()
      .includes(searchTerm),
  );

  function closePanel(restoreFocus = false) {
    if (restoreFocus) {
      if (panel === "search") searchToggle.current?.focus();
      if (panel === "menu") menuToggle.current?.focus();
    }
    setPanel(null);
    setQuery("");
  }

  function togglePanel(nextPanel: "menu" | "search") {
    if (panel === nextPanel) {
      closePanel(true);
    } else {
      setPanel(nextPanel);
      setQuery("");
    }
  }

  return (
    <header id="top" className={styles.header} onKeyDown={(event) => {
      if (event.key === "Escape" && panel) {
        event.preventDefault();
        closePanel(true);
      }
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
          <a className={styles.shopLink} href="#all-products" onClick={() => closePanel()}>Shop all</a>
          {categories.map((category) => (
            <a key={category.slug} href={`#shop-${category.slug}`} onClick={() => closePanel()}>
              {category.navigationLabel}
            </a>
          ))}
          <a href="#offers" onClick={() => closePanel()}>Offers</a>
          <a href="#store-info" onClick={() => closePanel()}>Visit shop</a>
        </nav>
        <div className={styles.actions}>
          <button
            type="button"
            className={styles.iconButton}
            ref={searchToggle}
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
            ref={menuToggle}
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
          <a href="#all-products" onClick={() => closePanel()}>Shop all <span aria-hidden="true">→</span></a>
          {categories.map((category) => (
            <a key={category.slug} href={`#shop-${category.slug}`} onClick={() => closePanel()}>
              {category.navigationLabel} <span aria-hidden="true">→</span>
            </a>
          ))}
          <a href="#offers" onClick={() => closePanel()}>Offers <span aria-hidden="true">→</span></a>
          <a href="#store-info" onClick={() => closePanel()}>Visit shop <span aria-hidden="true">→</span></a>
        </nav>
      </div>
      <div id="category-search" className={styles.searchPanel} hidden={panel !== "search"}>
        <div className="container">
          <label htmlFor="category-query">Search the product categories</label>
          {panel === "search" && (
            <>
              <input
                id="category-query"
                ref={searchInput}
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="e.g. helmets, gloves, phone mounts"
              />
              <div className={styles.searchResults} aria-live="polite">
                {matches.length ? matches.map((category) => (
                  <a key={category.slug} href={`#shop-${category.slug}`} onClick={() => closePanel()}>
                    {category.name} <span aria-hidden="true">→</span>
                  </a>
                )) : <p>No matching categories. Try another search.</p>}
              </div>
              <button className={styles.closeSearch} type="button" onClick={() => closePanel(true)}>Close search</button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
