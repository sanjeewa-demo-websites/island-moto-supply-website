import { canBeOrderedOnSale } from "./pricing";
import { publishedProducts } from "./product-details";
import type { Category, Product } from "./types";

/** Small, ordered previews; the catalogue remains the source of the complete range. */
export const CATEGORY_PREVIEW_LIMIT = 4;
export const PRODUCT_PREVIEW_LIMIT = 4;
export const CATEGORY_BUTTON_LIMIT = 6;

export function categoryPreview(categories: Category[]): Category[] {
  return categories.slice(0, CATEGORY_PREVIEW_LIMIT);
}

export function homeSelection(products: Product[], categorySlug?: string, showAll = false) {
  const published = publishedProducts(products);
  const matches = categorySlug
    ? published.filter((product) => product.categorySlug === categorySlug)
    : published.filter((product) => showAll || product.featured);
  const offers = published.filter(canBeOrderedOnSale);
  return {
    products: matches.slice(0, PRODUCT_PREVIEW_LIMIT),
    productCount: matches.length,
    offers: offers.slice(0, PRODUCT_PREVIEW_LIMIT),
    offerCount: offers.length,
  };
}
