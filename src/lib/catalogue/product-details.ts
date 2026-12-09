import { displayVariant, isInStock } from "./pricing";
import type { Product, ProductImage, ProductVariant } from "./types";

export function publishedProducts(products: Product[]): Product[] {
  return products.filter((product) => product.status === "published" && product.variants.length > 0);
}

export function findProduct(products: Product[], slug: string): Product | undefined {
  return publishedProducts(products).find((product) => product.slug === slug);
}

export function selectedVariant(product: Product, sku?: string | null): ProductVariant {
  return product.variants.find((variant) => variant.sku === sku) ?? displayVariant(product);
}

/** A shareable URL that preserves the displayed variant, including sale variants. */
export function productHref(product: Product, sku?: string): string {
  const route = `/shop/${encodeURIComponent(product.slug)}`;
  return sku && sku !== displayVariant(product).sku && product.variants.some((variant) => variant.sku === sku)
    ? `${route}?variant=${encodeURIComponent(sku)}`
    : route;
}

export function productImages(product: Product, variant: ProductVariant): ProductImage[] {
  const images = variant.image ? [variant.image, ...product.images] : product.images;
  return images.filter((image, index) => images.findIndex((item) => item.src === image.src) === index);
}

export function relatedProducts(products: Product[], product: Product, limit = 4): Product[] {
  return publishedProducts(products)
    .filter((item) => item.id !== product.id)
    .sort((a, b) =>
      Number(b.categorySlug === product.categorySlug) - Number(a.categorySlug === product.categorySlug) ||
      Number(isInStock(b)) - Number(isInStock(a)) ||
      Number(b.featured) - Number(a.featured),
    )
    .slice(0, limit);
}
