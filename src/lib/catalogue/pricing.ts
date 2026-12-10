import type { Product, ProductVariant } from "./types";

export function isDiscounted(variant: ProductVariant): boolean {
  return (
    variant.salePriceLkr !== undefined &&
    variant.salePriceLkr >= 0 &&
    variant.salePriceLkr < variant.regularPriceLkr
  );
}

/** Use the same sale badge on cards and product pages. */
export function discountLabel(variant: ProductVariant): string | null {
  if (!isDiscounted(variant)) return null;
  const percent = Math.round((1 - sellingPrice(variant) / variant.regularPriceLkr) * 100);
  return percent > 0 ? `Save ${percent}%` : "On sale";
}

export function sellingPrice(variant: ProductVariant): number {
  return isDiscounted(variant) ? variant.salePriceLkr! : variant.regularPriceLkr;
}

/** Both a manual availability override and physical stock must permit ordering. */
export function availableQuantity(variant: ProductVariant): number {
  return variant.availability === "in-stock" && Number.isSafeInteger(variant.stockQuantity) && variant.stockQuantity > 0
    ? variant.stockQuantity
    : 0;
}

export function isInStock(product: Product): boolean {
  return product.variants.some((variant) => availableQuantity(variant) > 0);
}

export function canBeOrderedOnSale(product: Product): boolean {
  return product.variants.some(
    (variant) => availableQuantity(variant) > 0 && isDiscounted(variant),
  );
}

export function displayVariants(product: Product, offersOnly = false): ProductVariant[] {
  const available = product.variants.filter((variant) => availableQuantity(variant) > 0);
  const discounted = offersOnly ? available.filter(isDiscounted) : [];
  if (discounted.length > 0) return discounted;
  return available.length ? available : product.variants;
}

export function displayVariant(product: Product, offersOnly = false): ProductVariant {
  const candidates = displayVariants(product, offersOnly);
  return candidates.reduce((lowest, variant) =>
    sellingPrice(variant) < sellingPrice(lowest) ? variant : lowest,
  );
}

const rupeeFormatter = new Intl.NumberFormat("en-LK", { maximumFractionDigits: 2 });

export function formatPrice(price: number): string {
  return `Rs. ${rupeeFormatter.format(price)}`;
}

export function variantLabel(variant: ProductVariant): string {
  return [variant.colour, variant.size].filter(Boolean).join(" · ") || "Standard";
}
