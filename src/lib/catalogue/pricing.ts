import type { Product, ProductVariant } from "./types";

export function isDiscounted(variant: ProductVariant): boolean {
  return (
    variant.salePriceLkr !== undefined &&
    variant.salePriceLkr >= 0 &&
    variant.salePriceLkr < variant.regularPriceLkr
  );
}

export function sellingPrice(variant: ProductVariant): number {
  return isDiscounted(variant) ? variant.salePriceLkr! : variant.regularPriceLkr;
}

export function isInStock(product: Product): boolean {
  return product.variants.some((variant) => variant.availability === "in-stock");
}

export function canBeOrderedOnSale(product: Product): boolean {
  return product.variants.some(
    (variant) => variant.availability === "in-stock" && isDiscounted(variant),
  );
}

export function displayVariants(product: Product, offersOnly = false): ProductVariant[] {
  const available = product.variants.filter((variant) => variant.availability === "in-stock");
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
