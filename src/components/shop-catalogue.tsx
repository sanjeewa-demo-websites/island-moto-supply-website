"use client";

import { useSearchParams } from "next/navigation";
import { useRef, useState } from "react";
import type { FormEvent } from "react";
import { formatPrice } from "@/lib/catalogue/pricing";
import {
  filterShopProducts, readShopFilters, shopHref,
  shopSortOptions, SHOP_PAGE_SIZE, subcategorySlug,
} from "@/lib/catalogue/shop-filters";
import type { ShopFilters } from "@/lib/catalogue/shop-filters";
import type { Category, Product } from "@/lib/catalogue/types";
import { ProductCard } from "./product-card";
import { ProductDialog } from "./product-dialog";
import styles from "@/app/shop/shop.module.css";

interface ShopCatalogueProps {
  categories: Category[];
  products: Product[];
}

function SearchForm({ initialQuery, onSearch }: { initialQuery: string; onSearch: (q: string) => void }) {
  const [query, setQuery] = useState(initialQuery);

  return (
    <form className={styles.searchForm} role="search" aria-label="Catalogue search" onSubmit={(event) => {
      event.preventDefault();
      onSearch(query.trim());
    }}>
      <label className="srOnly" htmlFor="shop-query">Search the catalogue</label>
      <input id="shop-query" type="search" value={query} onChange={(event) => setQuery(event.target.value)}
        placeholder="Search products…" maxLength={100} />
      <button type="submit" className={styles.primaryButton}>Search</button>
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

export function ShopCatalogue({ categories, products }: ShopCatalogueProps) {
  const params = useSearchParams();
  const filters = readShopFilters(params, categories);
  const category = categories.find((item) => item.slug === filters.category);
  const subcategory = category?.subcategories.find((item) => subcategorySlug(item) === filters.subcategory);
  const matched = filterShopProducts(products, categories, filters);
  const pageCount = Math.max(1, Math.ceil(matched.length / SHOP_PAGE_SIZE));
  const page = Math.min(filters.page, pageCount);
  const visible = matched.slice((page - 1) * SHOP_PAGE_SIZE, page * SHOP_PAGE_SIZE);
  const [resetEpoch, setResetEpoch] = useState(0);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<{ product: Product; sku: string } | null>(null);
  const resultsHeading = useRef<HTMLHeadingElement>(null);

  function update(patch: Partial<ShopFilters>) {
    // Read the latest URL so rapid successive changes cannot overwrite each other.
    const current = readShopFilters(new URLSearchParams(window.location.search), categories);
    const href = shopHref({ ...current, page: 1, ...patch });
    if (href !== window.location.pathname + window.location.search) {
      window.history.pushState(null, "", href);
    }
  }

  function reset() {
    setResetEpoch((epoch) => epoch + 1);
    if (window.location.search) window.history.pushState(null, "", "/shop");
  }

  const activeFilters = [
    ...(category ? [{ label: category.name, patch: { category: "", subcategory: "" } }] : []),
    ...(subcategory ? [{ label: subcategory, patch: { subcategory: "" } }] : []),
    ...(filters.q ? [{ label: `“${filters.q}”`, patch: { q: "" } }] : []),
    ...(filters.min !== null || filters.max !== null ? [{
      label: filters.min !== null && filters.max !== null
        ? `${formatPrice(filters.min)} – ${formatPrice(filters.max)}`
        : filters.min !== null ? `From ${formatPrice(filters.min)}` : `Up to ${formatPrice(filters.max!)}`,
      patch: { min: null, max: null },
    }] : []),
    ...(filters.stock ? [{ label: filters.stock === "in-stock" ? "In stock" : "Out of stock", patch: { stock: "" as const } }] : []),
    ...(filters.offers ? [{ label: "Offers only", patch: { offers: false } }] : []),
  ];

  function changePage(nextPage: number) {
    update({ page: nextPage });
    resultsHeading.current?.focus();
    resultsHeading.current?.scrollIntoView({ block: "start" });
  }

  return (
    <>
      <SearchForm key={`${resetEpoch}:${filters.q}`} initialQuery={filters.q} onSearch={(q) => {
        update({ q });
        resultsHeading.current?.focus({ preventScroll: true });
      }} />
      <div className={styles.catalogue}>
        <button type="button" className={styles.filterToggle} aria-expanded={filtersOpen} aria-controls="shop-filters"
          onClick={() => setFiltersOpen(!filtersOpen)}>
          <span>Filters{activeFilters.length ? ` (${activeFilters.length})` : ""}</span>
          <span aria-hidden="true">{filtersOpen ? "−" : "+"}</span>
        </button>
        <aside id="shop-filters" className={styles.filters} data-open={filtersOpen} aria-label="Product filters">
          <div className={styles.filterHeading}>
            <h2>Filters</h2>
            <button type="button" className={styles.textButton} onClick={reset}>Clear all</button>
          </div>
          <fieldset className={styles.filterGroup}>
            <legend>Categories</legend>
            <div className={styles.categoryOptions}>
              <button type="button" aria-pressed={!category} onClick={() => update({ category: "", subcategory: "" })}>All categories</button>
              {categories.map((item) => (
                <button key={item.slug} type="button" aria-pressed={category?.slug === item.slug}
                  onClick={() => update({ category: item.slug, subcategory: "" })}>{item.name}</button>
              ))}
            </div>
            {category && (
              <label className={styles.selectLabel}>Subcategory
                <select value={filters.subcategory} onChange={(event) => update({ subcategory: event.target.value })}>
                  <option value="">All {category.name.toLowerCase()}</option>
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
          <fieldset className={styles.filterGroup}>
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
          </fieldset>
          <button type="button" className={styles.mobileDone} onClick={() => {
            setFiltersOpen(false);
            resultsHeading.current?.focus();
            resultsHeading.current?.scrollIntoView({ block: "start" });
          }}>Show {matched.length} {matched.length === 1 ? "product" : "products"}</button>
        </aside>

        <section className={styles.results} aria-labelledby="shop-results-title">
          <div className={styles.resultsHeading}>
            <div>
              <h2 id="shop-results-title" ref={resultsHeading} tabIndex={-1}>{subcategory ?? category?.name ?? "All products"}</h2>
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
                <button key={filter.label} type="button" onClick={() => { update(filter.patch); resultsHeading.current?.focus({ preventScroll: true }); }}>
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
                  onSelect={(product, sku) => setSelectedProduct({ product, sku })}
                  offersOnly={filters.offers}
                  imageSizes="(max-width: 760px) 46vw, (max-width: 1023px) 30vw, (max-width: 1149px) 33vw, (max-width: 1400px) 24vw, 342px" />
              ))}
            </div>
          ) : (
            <div className={styles.empty}>
              <h3>No products found</h3>
              <p>Try another search or change the filters to find what you need.</p>
              <button type="button" className={styles.primaryButton} onClick={() => { reset(); resultsHeading.current?.focus({ preventScroll: true }); }}>Clear all filters</button>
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
      {selectedProduct && (
        <ProductDialog key={selectedProduct.product.id} product={selectedProduct.product}
          initialSku={selectedProduct.sku} onClose={() => setSelectedProduct(null)} />
      )}
    </>
  );
}
