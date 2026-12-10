"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useRef, useState } from "react";
import type { FormEvent } from "react";
import { CATEGORY_BUTTON_LIMIT } from "@/lib/catalogue/home-selection";
import { canBeOrderedOnSale, formatPrice } from "@/lib/catalogue/pricing";
import {
  filterShopProducts, readShopFilters, shopHref,
  shopSortOptions, SHOP_PAGE_SIZE, subcategorySlug,
} from "@/lib/catalogue/shop-filters";
import type { CatalogueMode, ShopFilters } from "@/lib/catalogue/shop-filters";
import type { Category, Product } from "@/lib/catalogue/types";
import { ProductCard } from "./product-card";
import styles from "@/app/shop/shop.module.css";

interface ShopCatalogueProps {
  categories: Category[];
  products: Product[];
  mode?: CatalogueMode;
}

function SearchForm({ id, initialQuery, onSearch }: { id: string; initialQuery: string; onSearch: (q: string) => void }) {
  const [query, setQuery] = useState(initialQuery);

  return (
    <form className={styles.searchForm} role="search" aria-label="Catalogue search" onSubmit={(event) => {
      event.preventDefault();
      onSearch(query.trim());
    }}>
      <label className={styles.searchLabel} htmlFor={id}>Search the catalogue</label>
      <div className={styles.searchRow}>
        <div className={styles.searchField}>
          <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg>
          <input id={id} type="search" value={query} onChange={(event) => setQuery(event.target.value)}
            placeholder="Product, brand or keyword…" maxLength={100} />
        </div>
        <button type="submit" className={styles.primaryButton}>Search</button>
      </div>
    </form>
  );
}

function PriceFilter({ min, max, resetEpoch, onApply }: {
  min: number | null; max: number | null; resetEpoch: number; onApply: (min: number | null, max: number | null) => void;
}) {
  const fieldKey = `${resetEpoch}:${min}:${max}`;
  const [feedback, setFeedback] = useState<{ key: string; message: string } | null>(null);
  const error = feedback?.key === fieldKey ? feedback.message : "";
  const setError = (message: string) => setFeedback(message ? { key: fieldKey, message } : null);
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const low = String(data.get("min") ?? "");
    const high = String(data.get("max") ?? "");
    const minPrice = low === "" ? null : Number(low);
    const maxPrice = high === "" ? null : Number(high);
    if ((minPrice !== null && !Number.isFinite(minPrice)) || (maxPrice !== null && !Number.isFinite(maxPrice))) {
      setError("Enter a valid price.");
      return;
    }
    if (minPrice !== null && maxPrice !== null && minPrice > maxPrice) {
      setError("Maximum price must be at least the minimum.");
      return;
    }
    setError("");
    onApply(minPrice, maxPrice);
  }

  return (
    <form onSubmit={submit} className={styles.priceForm} onChange={() => { if (error) setError(""); }}>
      <div className={styles.priceInputs}>
        <label>Min (Rs.)<input key={`min:${fieldKey}`} name="min" type="number" min="0" max="999999999.99" step="0.01" defaultValue={min ?? ""} placeholder="0" /></label>
        <label>Max (Rs.)<input key={`max:${fieldKey}`} name="max" type="number" min="0" max="999999999.99" step="0.01" defaultValue={max ?? ""} placeholder="Any" /></label>
      </div>
      {error && <p className={styles.errorText} role="alert">{error}</p>}
      <button className={styles.secondaryButton} type="submit">Apply price</button>
      <p className={styles.filterHint}>Based on the displayed starting price.</p>
    </form>
  );
}

export function ShopCatalogue({ categories, products, mode = "shop" }: ShopCatalogueProps) {
  const params = useSearchParams();
  const filters = readShopFilters(params, categories, mode);
  const offersPage = mode === "offers";
  const category = categories.find((item) => item.slug === filters.category);
  const subcategory = category?.subcategories.find((item) => subcategorySlug(item) === filters.subcategory);
  const matched = filterShopProducts(products, categories, filters);
  const catalogueHasProducts = products.some((product) => product.status === "published" && product.variants.length > 0);
  const catalogueHasOffers = offersPage && products.some((product) => product.status === "published" && canBeOrderedOnSale(product));
  const pageCount = Math.max(1, Math.ceil(matched.length / SHOP_PAGE_SIZE));
  const page = Math.min(filters.page, pageCount);
  const visible = matched.slice((page - 1) * SHOP_PAGE_SIZE, page * SHOP_PAGE_SIZE);
  const [resetEpoch, setResetEpoch] = useState(0);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const resultsHeading = useRef<HTMLHeadingElement>(null);

  function update(patch: Partial<ShopFilters>) {
    // Read the latest URL so rapid successive changes cannot overwrite each other.
    const current = readShopFilters(new URLSearchParams(window.location.search), categories, mode);
    const href = shopHref({ ...current, page: 1, ...patch }, mode);
    if (href !== window.location.pathname + window.location.search) {
      window.history.pushState(null, "", href);
    }
  }

  function reset() {
    setResetEpoch((epoch) => epoch + 1);
    if (window.location.search) window.history.pushState(null, "", shopHref({}, mode));
  }

  const activeFilters = [
    ...(category ? [{ key: "category", label: category.name, patch: { category: "", subcategory: "" } }] : []),
    ...(subcategory ? [{ key: "subcategory", label: subcategory, patch: { subcategory: "" } }] : []),
    ...(filters.q ? [{ key: "query", label: `“${filters.q}”`, patch: { q: "" } }] : []),
    ...(filters.min !== null || filters.max !== null ? [{
      key: "price",
      label: filters.min !== null && filters.max !== null
        ? `${formatPrice(filters.min)} – ${formatPrice(filters.max)}`
        : filters.min !== null ? `From ${formatPrice(filters.min)}` : `Up to ${formatPrice(filters.max!)}`,
      patch: { min: null, max: null },
    }] : []),
    ...(filters.stock ? [{ key: "stock", label: filters.stock === "in-stock" ? "In stock" : "Out of stock", patch: { stock: "" as const } }] : []),
    ...(!offersPage && filters.offers ? [{ key: "offers", label: "Offers only", patch: { offers: false } }] : []),
  ];

  function changePage(nextPage: number) {
    update({ page: nextPage });
    resultsHeading.current?.focus();
    resultsHeading.current?.scrollIntoView({ block: "start" });
  }

  return (
    <>
      <SearchForm id={`${mode}-query`} key={`${resetEpoch}:${filters.q}`} initialQuery={filters.q} onSearch={(q) => {
        update({ q });
        resultsHeading.current?.focus({ preventScroll: true });
      }} />
      <div className={styles.catalogue}>
        <button type="button" className={styles.filterToggle} aria-expanded={filtersOpen} aria-controls={`${mode}-filters`}
          onClick={() => setFiltersOpen(!filtersOpen)}>
          <span>Filters{activeFilters.length ? ` (${activeFilters.length})` : ""}</span>
          <span aria-hidden="true">{filtersOpen ? "−" : "+"}</span>
        </button>
        <aside id={`${mode}-filters`} className={styles.filters} data-open={filtersOpen} aria-label="Product filters">
          <div className={styles.filterHeading}>
            <h2>Filters</h2>
            <button type="button" className={styles.textButton} onClick={reset}>Clear all</button>
          </div>
          <fieldset className={styles.filterGroup}>
            <legend>Categories</legend>
            {categories.length > CATEGORY_BUTTON_LIMIT ? (
              <label className={styles.selectLabel}><span className="srOnly">Category</span>
                <select value={filters.category} onChange={(event) => update({ category: event.target.value, subcategory: "" })}>
                  <option value="">All categories</option>
                  {categories.map((item) => <option key={item.slug} value={item.slug}>{item.name}</option>)}
                </select>
              </label>
            ) : <div className={styles.categoryOptions}>
              <button type="button" aria-pressed={!category} onClick={() => update({ category: "", subcategory: "" })}>All categories</button>
              {categories.map((item) => (
                <button key={item.slug} type="button" aria-pressed={category?.slug === item.slug}
                  onClick={() => update({ category: item.slug, subcategory: "" })}>{item.name}</button>
              ))}
            </div>}
            {category && category.subcategories.length > 0 && (
              <label className={styles.selectLabel}>Subcategory
                <select value={filters.subcategory} onChange={(event) => update({ subcategory: event.target.value })}>
                  <option value="">All subcategories</option>
                  {category.subcategories.map((item) => <option key={item} value={subcategorySlug(item)}>{item}</option>)}
                </select>
              </label>
            )}
          </fieldset>
          <fieldset className={styles.filterGroup}>
            <legend>Price range</legend>
            <PriceFilter min={filters.min} max={filters.max} resetEpoch={resetEpoch}
              onApply={(min, max) => update({ min, max })} />
          </fieldset>
          {!offersPage && <fieldset className={styles.filterGroup}>
            <legend>Availability</legend>
            <label className={styles.selectLabel}>
              <span className="srOnly">Stock availability</span>
              <select value={filters.stock} onChange={(event) => update({ stock: event.target.value as ShopFilters["stock"] })}>
                <option value="">All products</option>
                <option value="in-stock">In stock</option>
                <option value="out-of-stock">Out of stock</option>
              </select>
            </label>
            <label className={styles.checkbox}>
              <input type="checkbox" checked={filters.offers} onChange={(event) => update({ offers: event.target.checked })} />
              On offer only
            </label>
          </fieldset>}
          <button type="button" className={styles.mobileDone} onClick={() => {
            setFiltersOpen(false);
            resultsHeading.current?.focus();
            resultsHeading.current?.scrollIntoView({ block: "start" });
          }}>Show {matched.length} {matched.length === 1 ? "product" : "products"}</button>
        </aside>

        <section className={styles.results} aria-labelledby={`${mode}-results-title`}>
          <div className={styles.resultsHeading}>
            <div>
              <h2 id={`${mode}-results-title`} ref={resultsHeading} tabIndex={-1}>{subcategory ?? category?.name ?? (offersPage ? "All offers" : "All products")}</h2>
              <p className={styles.resultCount} role="status">{matched.length} {matched.length === 1 ? "product" : "products"} found</p>
            </div>
            <label className={styles.sortLabel}>Sort by
              <select value={filters.sort} onChange={(event) => update({ sort: event.target.value as ShopFilters["sort"] })}>
                {shopSortOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
              </select>
            </label>
          </div>
          {activeFilters.length > 0 && (
            <div className={styles.activeFilters} aria-label="Active filters">
              {activeFilters.map((filter) => (
                <button key={filter.key} type="button" onClick={() => { update(filter.patch); resultsHeading.current?.focus({ preventScroll: true }); }}>
                  <span>{filter.label}</span><span aria-hidden="true">×</span><span className="srOnly"> — remove filter</span>
                </button>
              ))}
            </div>
          )}
          {visible.length ? (
            <div className={styles.productGrid}>
              {visible.map((product) => (
                <ProductCard key={product.id} product={product}
                  categoryName={categories.find((item) => item.slug === product.categorySlug)?.name ?? product.subcategory ?? ""}
                  offersOnly={filters.offers}
                  imageSizes="(max-width: 760px) 46vw, (max-width: 1023px) 30vw, (max-width: 1149px) 33vw, (max-width: 1400px) 24vw, 342px" />
              ))}
            </div>
          ) : (
            <div className={styles.empty}>
              <h3>{offersPage ? "No offers found" : "No products found"}</h3>
              <p>{!catalogueHasProducts ? "Our range is being updated. Check back soon." : offersPage && !catalogueHasOffers ? "There are no current offers. Check back soon or browse the full range." : offersPage ? "Try another search or change the filters to browse available offers." : "Try another search or change the filters to find what you need."}</p>
              {activeFilters.length > 0 ? (
                <button type="button" className={styles.primaryButton} onClick={() => { reset(); resultsHeading.current?.focus({ preventScroll: true }); }}>Clear all filters</button>
              ) : offersPage ? (
                <Link className={styles.primaryButton} href="/shop">Browse all products</Link>
              ) : (
                <Link className={styles.primaryButton} href="/contact">Contact us</Link>
              )}
            </div>
          )}
          {pageCount > 1 && (
            <nav className={styles.pagination} aria-label="Product pages">
              <button className={styles.secondaryButton} disabled={page === 1} onClick={() => changePage(page - 1)}>Previous</button>
              <span>Page {page} of {pageCount}</span>
              <button className={styles.secondaryButton} disabled={page === pageCount} onClick={() => changePage(page + 1)}>Next</button>
            </nav>
          )}
        </section>
      </div>

    </>
  );
}
