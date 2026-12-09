"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { shopHref } from "@/lib/catalogue/shop-filters";
import { useEffect, useRef, useState } from "react";
import type { Category } from "@/lib/catalogue/types";
import { Brand } from "./brand";
import styles from "./site-header.module.css";

interface SiteHeaderProps {
  categories: Category[];
}

export function SiteHeader({ categories }: SiteHeaderProps) {
  const router = useRouter();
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
        <Brand onNavigate={() => closePanel()} />
        <nav className={styles.desktopNav} aria-label="Main navigation">
          <Link className={styles.shopLink} href="/shop" onNavigate={() => closePanel()}>Shop all</Link>
          {categories.map((category) => (
            <Link key={category.slug} href={shopHref({ category: category.slug })} onNavigate={() => closePanel()}>
              {category.navigationLabel}
            </Link>
          ))}
          <Link href="/#offers" onNavigate={() => closePanel()}>Offers</Link>
          <Link href="/#store-info" onNavigate={() => closePanel()}>Visit shop</Link>
        </nav>
        <div className={styles.actions}>
          <button
            type="button"
            className={styles.iconButton}
            ref={searchToggle}
            aria-label="Search products"
            aria-expanded={panel === "search"}
            aria-controls="site-search"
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
          <Link href="/shop" onNavigate={() => closePanel()}>Shop all <span aria-hidden="true">→</span></Link>
          {categories.map((category) => (
            <Link key={category.slug} href={shopHref({ category: category.slug })} onNavigate={() => closePanel()}>
              {category.navigationLabel} <span aria-hidden="true">→</span>
            </Link>
          ))}
          <Link href="/#offers" onNavigate={() => closePanel()}>Offers <span aria-hidden="true">→</span></Link>
          <Link href="/#store-info" onNavigate={() => closePanel()}>Visit shop <span aria-hidden="true">→</span></Link>
        </nav>
      </div>
      <div id="site-search" className={styles.searchPanel} hidden={panel !== "search"}>
        <div className="container">
          <label htmlFor="site-query">Search products</label>
          {panel === "search" && (
            <>
              <form className={styles.searchForm} role="search" aria-label="Site search" onSubmit={(event) => {
                event.preventDefault();
                router.push(shopHref({ q: query.trim() }));
                closePanel();
              }}>
                <input
                  id="site-query"
                  ref={searchInput}
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search products…"
                  maxLength={100}
                />
                <button className={styles.searchSubmit} type="submit">Search</button>
              </form>
              {matches.length > 0 && <div className={styles.searchResults} aria-label="Matching categories">
                {matches.map((category) => (
                  <Link key={category.slug} href={shopHref({ category: category.slug })} onNavigate={() => closePanel()}>
                    {category.name} <span aria-hidden="true">→</span>
                  </Link>
                ))}
              </div>}
              <button className={styles.closeSearch} type="button" onClick={() => closePanel(true)}>Close search</button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
