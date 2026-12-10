import type { Category, Product, ProductImage, ProductVariant } from "./types";
import { PRODUCT_NAME_LIMIT, VARIANT_LABEL_LIMIT } from "./types";
import { variantLabel } from "./pricing";
import type { CatalogueSnapshot, StorefrontSettings } from "../storefront-types";
import { subcategorySlug } from "./shop-filters";
import { districts } from "../checkout/checkout";

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const nonempty = (value: string) => typeof value === "string" && value.trim().length > 0;
const money = (value: number) => Number.isFinite(value) && value >= 0 && value <= 8_000_000 && Math.abs(value * 100 - Math.round(value * 100)) < 1e-6;
function requireData(condition: boolean, message: string) {
  if (!condition) throw new Error(`Invalid storefront data: ${message}`);
}
function validateImage(image: ProductImage, label: string) {
  // Current Next Image configuration serves local media only. Add a vetted remote allowlist when integrating Payload.
  requireData(typeof image.src === "string" && /^\/(?:images|media)\/[a-zA-Z0-9_./-]+$/.test(image.src) && !image.src.split("/").includes("..") && !image.src.includes("//") && nonempty(image.alt), `${label} image`);
}

// Explicit projection is a second boundary: even if an adapter passes extra CMS
// fields, no unpublished/private data is serialized into client component props.
const publicImage = ({ src, alt }: ProductImage): ProductImage => ({ src, alt });
const publicVariant = (variant: ProductVariant): ProductVariant => ({
  sku: variant.sku, size: variant.size, colour: variant.colour,
  regularPriceLkr: variant.regularPriceLkr, salePriceLkr: variant.salePriceLkr,
  stockQuantity: variant.stockQuantity, availability: variant.availability,
  ...(variant.image ? { image: publicImage(variant.image) } : {}),
});
const publicCategory = (category: Category): Category => ({
  slug: category.slug, name: category.name,
  description: category.description, subcategories: [...category.subcategories],
  image: publicImage(category.image),
});
const publicProduct = (product: Product): Product => ({
  id: product.id, slug: product.slug, name: product.name, brand: product.brand,
  categorySlug: product.categorySlug, subcategory: product.subcategory,
  description: product.description, images: product.images.map(publicImage),
  variants: product.variants.map(publicVariant),
  specifications: product.specifications.map(({ label, value }) => ({ label, value })),
  ...(product.compatibility ? { compatibility: [...product.compatibility] } : {}),
  featured: product.featured, status: "published",
});

/** Validate the mapped public contract and omit drafts/archived products on every read. */
export function prepareCatalogue(snapshot: CatalogueSnapshot): CatalogueSnapshot {
  const categorySlugs = new Set<string>();
  const ids = new Set<string>();
  const slugs = new Set<string>();
  const skus = new Set<string>();
  for (const category of snapshot.categories) {
    requireData(slugPattern.test(category.slug) && !categorySlugs.has(category.slug), `duplicate or invalid category slug: ${category.slug}`);
    categorySlugs.add(category.slug);
    requireData(nonempty(category.name) && nonempty(category.description), `category text: ${category.slug}`);
    const subcategorySlugs = category.subcategories.map(subcategorySlug);
    requireData(subcategorySlugs.every(nonempty) && new Set(subcategorySlugs).size === subcategorySlugs.length, `duplicate or empty subcategory slug: ${category.slug}`);
    validateImage(category.image, category.slug);
  }
  for (const product of snapshot.products) {
    requireData(["published", "draft", "archived"].includes(product.status), `product status: ${product.id}`);
    requireData(nonempty(product.id) && product.id.length <= 150 && !ids.has(product.id), `duplicate or missing product ID: ${product.id}`);
    requireData(slugPattern.test(product.slug) && !slugs.has(product.slug), `duplicate or invalid product slug: ${product.slug}`);
    ids.add(product.id);
    slugs.add(product.slug);
    if (product.status !== "published") continue;
    const category = snapshot.categories.find((entry) => entry.slug === product.categorySlug);
    requireData(Boolean(category), `missing category for ${product.slug}`);
    requireData(!product.subcategory || Boolean(category?.subcategories.includes(product.subcategory)), `unknown subcategory for ${product.slug}`);
    requireData(nonempty(product.name) && product.name.length <= PRODUCT_NAME_LIMIT && nonempty(product.description) && nonempty(product.brand), `product text: ${product.slug}`);
    requireData(product.images.length > 0 && product.variants.length > 0, `missing images or variants: ${product.slug}`);
    for (const image of product.images) validateImage(image, product.slug);
    for (const variant of product.variants) {
      requireData(nonempty(variant.sku) && variant.sku.length <= 150 && !skus.has(variant.sku), `duplicate or missing public SKU: ${variant.sku}`);
      skus.add(variant.sku);
      requireData((variant.size === undefined || typeof variant.size === "string") &&
        (variant.colour === undefined || typeof variant.colour === "string") &&
        variantLabel(variant).length <= VARIANT_LABEL_LIMIT, `invalid variant label: ${variant.sku}`);
      requireData(money(variant.regularPriceLkr) && variant.regularPriceLkr > 0, `invalid regular price: ${variant.sku}`);
      requireData(variant.salePriceLkr === undefined || (money(variant.salePriceLkr) && variant.salePriceLkr < variant.regularPriceLkr), `invalid sale price: ${variant.sku}`);
      requireData(Number.isSafeInteger(variant.stockQuantity) && variant.stockQuantity >= 0, `invalid stock quantity: ${variant.sku}`);
      requireData(variant.availability === "in-stock" || variant.availability === "out-of-stock", `invalid availability: ${variant.sku}`);
      if (variant.image) validateImage(variant.image, variant.sku);
    }
  }
  return { categories: snapshot.categories.map(publicCategory), products: snapshot.products.filter((product) => product.status === "published").map(publicProduct) };
}

export function validateSettings(settings: StorefrontSettings): StorefrontSettings {
  const { store, deliveryPolicy, exchangePolicy } = settings;
  requireData([store.name, store.location, store.delivery, store.pickup].every(nonempty), "store details");
  requireData(store.hours.length > 0 && store.hours.every((entry) => nonempty(entry.days) && nonempty(entry.time)), "opening hours");
  validateImage(store.image, "store");
  requireData(deliveryPolicy.localDistricts.length > 0 && new Set(deliveryPolicy.localDistricts).size === deliveryPolicy.localDistricts.length &&
    deliveryPolicy.localDistricts.every((district) => districts.some((entry) => entry === district)), "delivery districts");
  requireData(money(deliveryPolicy.localFeeLkr) && money(deliveryPolicy.otherFeeLkr) && deliveryPolicy.pickupFeeLkr === 0, "delivery fees");
  requireData(nonempty(deliveryPolicy.localEstimate) && nonempty(deliveryPolicy.otherEstimate), "delivery estimates");
  requireData(Number.isSafeInteger(exchangePolicy.requestWindowDays) && exchangePolicy.requestWindowDays > 0, "exchange window");
  return {
    store: {
      name: store.name, location: store.location, delivery: store.delivery, pickup: store.pickup,
      hours: store.hours.map(({ days, time }) => ({ days, time })), image: publicImage(store.image),
    },
    deliveryPolicy: {
      localDistricts: [...deliveryPolicy.localDistricts], localFeeLkr: deliveryPolicy.localFeeLkr,
      otherFeeLkr: deliveryPolicy.otherFeeLkr, pickupFeeLkr: 0,
      localEstimate: deliveryPolicy.localEstimate, otherEstimate: deliveryPolicy.otherEstimate,
    },
    exchangePolicy: { requestWindowDays: exchangePolicy.requestWindowDays },
  };
}
