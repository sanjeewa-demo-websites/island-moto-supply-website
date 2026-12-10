import { canBeOrderedOnSale, displayVariant, isInStock, sellingPrice } from "./pricing";
import type { Category, Product } from "./types";

export const shopSortOptions = [
  { value: "featured", label: "Featured" },
  { value: "price-low", label: "Price: low to high" },
  { value: "price-high", label: "Price: high to low" },
  { value: "name-az", label: "Name: A–Z" },
  { value: "name-za", label: "Name: Z–A" },
] as const;

type Sort = (typeof shopSortOptions)[number]["value"];
type Stock = "" | "in-stock" | "out-of-stock";
export type CatalogueMode = "shop" | "offers";

export interface ShopFilters {
  q: string;
  category: string;
  subcategory: string;
  min: number | null;
  max: number | null;
  stock: Stock;
  offers: boolean;
  sort: Sort;
  page: number;
}

export const defaultShopFilters: ShopFilters = {
  q: "",
  category: "",
  subcategory: "",
  min: null,
  max: null,
  stock: "",
  offers: false,
  sort: "featured",
  page: 1,
};

export const SHOP_PAGE_SIZE = 12;

export function subcategorySlug(value: string): string {
  return value.normalize("NFC").toLowerCase().replace(/[^\p{L}\p{N}\p{M}]+/gu, "-").replace(/^-|-$/g, "");
}

function readPrice(value: string | null): number | null {
  if (value === null || !/^\d+(?:\.\d{1,2})?$/.test(value)) return null;
  const price = Number(value);
  return Number.isFinite(price) && price >= 0 && price <= 999999999.99 ? price : null;
}

/** Parse URLs defensively. Unknown filters fall back to safe defaults. */
export function readShopFilters(params: Pick<URLSearchParams, "get">, categories: Category[], mode: CatalogueMode = "shop"): ShopFilters {
  const category = categories.find((item) => item.slug === params.get("category"));
  const subcategory = category?.subcategories.find((item) => subcategorySlug(item) === params.get("subcategory"));
  const stock = params.get("stock");
  const sort = shopSortOptions.find((option) => option.value === params.get("sort"))?.value;
  const min = readPrice(params.get("min"));
  const max = readPrice(params.get("max"));
  const validRange = min === null || max === null || min <= max;
  const page = Number(params.get("page"));

  return {
    q: (params.get("q") ?? "").trim().slice(0, 100),
    category: category?.slug ?? "",
    subcategory: subcategory ? subcategorySlug(subcategory) : "",
    min: validRange ? min : null,
    max: validRange ? max : null,
    stock: mode === "shop" && (stock === "in-stock" || stock === "out-of-stock") ? stock : "",
    offers: mode === "offers" || params.get("offers") === "1",
    sort: sort ?? "featured",
    page: Number.isSafeInteger(page) && page > 0 ? page : 1,
  };
}

export function shopHref(filters: Partial<ShopFilters> = {}, mode: CatalogueMode = "shop"): string {
  const params = new URLSearchParams();
  const { q, category, subcategory, min, max, stock, offers, sort, page } = { ...defaultShopFilters, ...filters };
  if (q.trim()) params.set("q", q.trim().slice(0, 100));
  if (category) params.set("category", category);
  if (category && subcategory) params.set("subcategory", subcategory);
  if (min !== null) params.set("min", String(min));
  if (max !== null) params.set("max", String(max));
  if (mode === "shop" && stock) params.set("stock", stock);
  if (mode === "shop" && offers) params.set("offers", "1");
  if (sort !== "featured") params.set("sort", sort);
  if (page > 1) params.set("page", String(page));
  return params.size ? `/${mode}?${params}` : `/${mode}`;
}

function normalizeSearch(value: string): string {
  return value.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

/** Shared by the demo catalogue and a future CMS-backed catalogue. */
export function filterShopProducts(products: Product[], categories: Category[], filters: ShopFilters): Product[] {
  const tokens = normalizeSearch(filters.q).split(" ").filter(Boolean);
  if (filters.q && !tokens.length) return [];
  const categoryNames = new Map(categories.map((category) => [category.slug, category.name]));
  const priceOf = (product: Product) => sellingPrice(displayVariant(product, filters.offers));

  const matches = products.filter((product) => {
    if (product.status !== "published" || !product.variants.length) return false;
    if (filters.category && product.categorySlug !== filters.category) return false;
    if (filters.subcategory && subcategorySlug(product.subcategory ?? "") !== filters.subcategory) return false;
    if (filters.stock === "in-stock" && !isInStock(product)) return false;
    if (filters.stock === "out-of-stock" && isInStock(product)) return false;
    if (filters.offers && !canBeOrderedOnSale(product)) return false;
    // Filter and sort by the exact starting price displayed on the card.
    const price = priceOf(product);
    if (filters.min !== null && price < filters.min) return false;
    if (filters.max !== null && price > filters.max) return false;

    if (tokens.length) {
      const searchable = normalizeSearch([
        product.name, product.brand, product.description, categoryNames.get(product.categorySlug),
        product.subcategory, ...product.variants.flatMap((variant) => [variant.sku, variant.size, variant.colour]),
        ...product.specifications.flatMap(({ label, value }) => [label, value]),
        ...(product.compatibility ?? []),
      ].filter(Boolean).join(" "));
      if (!tokens.every((token) => searchable.includes(token))) return false;
    }

    return true;
  });

  return matches.sort((a, b) => {
    switch (filters.sort) {
      case "price-low": return priceOf(a) - priceOf(b);
      case "price-high": return priceOf(b) - priceOf(a);
      case "name-az": return a.name.localeCompare(b.name, "en-LK");
      case "name-za": return b.name.localeCompare(a.name, "en-LK");
      default: return Number(b.featured) - Number(a.featured);
    }
  });
}
