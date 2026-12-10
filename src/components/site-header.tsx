"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { Brand } from "./brand";
import { useCart } from "./cart-provider";
import styles from "./site-header.module.css";

const navigationLinks = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop" },
  { href: "/offers", label: "Offers" },
  { href: "/about", label: "About us" },
  { href: "/contact", label: "Contact" },
] as const;

interface NavigationLinksProps {
  mobile?: boolean;
  onNavigate: () => void;
}

function NavigationLinks({ mobile, onNavigate, pathname }: NavigationLinksProps & { pathname?: string }) {
  return navigationLinks.map(({ href, label }) => (
    <Link
      key={href}
      href={href}
      aria-current={pathname === href ? "page" : href === "/shop" && pathname?.startsWith("/shop/") ? "location" : undefined}
      onNavigate={onNavigate}
    >
      {label}{mobile && <span aria-hidden="true">→</span>}
    </Link>
  ));
}

// Route data is read only inside the boundary; the navigation itself remains
// available in the prefetched shell, including for newly published products.
function ActiveNavigationLinks(props: NavigationLinksProps) {
  const pathname = usePathname();
  return <NavigationLinks {...props} pathname={pathname} />;
}

function PageLinks(props: NavigationLinksProps) {
  return (
    <Suspense fallback={<NavigationLinks {...props} />}>
      <ActiveNavigationLinks {...props} />
    </Suspense>
  );
}

export function SiteHeader() {
  const { totals, ready } = useCart();
  const itemCount = ready ? totals.itemCount : 0;
  const [menuOpen, setMenuOpen] = useState(false);
  const menuToggle = useRef<HTMLButtonElement>(null);

  // Discard an open mobile menu when moving to the desktop layout.
  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 961px)");
    function handleChange(event: MediaQueryListEvent) {
      if (event.matches) setMenuOpen(false);
    }
    desktop.addEventListener("change", handleChange);
    return () => desktop.removeEventListener("change", handleChange);
  }, []);

  function closeMenu(restoreFocus = false) {
    if (restoreFocus) menuToggle.current?.focus();
    setMenuOpen(false);
  }

  return (
    <header id="top" className={styles.header} onKeyDown={(event) => {
      if (event.key === "Escape" && menuOpen) {
        event.preventDefault();
        closeMenu(true);
      }
    }}>
      <div className={styles.announcement}>
        <div className="container">
          <span>Motorcycle gear &amp; accessories</span>
          <span>Islandwide delivery · Sri Lanka</span>
        </div>
      </div>
      <div className={`container ${styles.navigation}`}>
        <Brand onNavigate={() => closeMenu()} />
        <nav className={styles.desktopNav} aria-label="Main navigation">
          <PageLinks onNavigate={() => closeMenu()} />
        </nav>
        <div className={styles.actions}>
          <Link
            className={`${styles.iconButton} ${styles.cartButton}`}
            href="/cart"
            aria-label={itemCount > 99 ? `Shopping cart, 99+ items (${itemCount} total)` : `Shopping cart, ${itemCount} ${itemCount === 1 ? "item" : "items"}`}
            onNavigate={() => closeMenu()}
          >
            <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 3h2l2.4 12h11.8l2-8H6" /><circle cx="9" cy="20" r="1.2" /><circle cx="18" cy="20" r="1.2" />
            </svg>
            {itemCount > 0 && <span className={styles.cartCount} aria-hidden="true">{itemCount > 99 ? "99+" : itemCount}</span>}
          </Link>
          <button
            type="button"
            className={`${styles.iconButton} ${styles.menuButton}`}
            ref={menuToggle}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <span className={styles.menuIcon} data-open={menuOpen} aria-hidden="true"><span/><span/><span/></span>
          </button>
        </div>
      </div>
      <div id="mobile-navigation" className={styles.mobilePanel} hidden={!menuOpen}>
        <nav className="container" aria-label="Mobile navigation">
          <PageLinks mobile onNavigate={() => closeMenu()} />
        </nav>
      </div>
    </header>
  );
}
