/** Public text limits shared by catalogue validation and browser receipts. */
export const PRODUCT_NAME_LIMIT = 250;
export const VARIANT_LABEL_LIMIT = 250;

export interface Category {
  slug: string;
  name: string;
  description: string;
  subcategories: string[];
  image: ProductImage;
}

export interface ProductImage {
  src: string;
  alt: string;
}

export interface ProductVariant {
  sku: string;
  size?: string;
  colour?: string;
  regularPriceLkr: number;
  salePriceLkr?: number;
  /** Sample stock count in the demo; later supplied by the catalogue backend. */
  stockQuantity: number;
  availability: "in-stock" | "out-of-stock";
  image?: ProductImage;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  brand: string;
  categorySlug: string;
  subcategory?: string;
  description: string;
  images: ProductImage[];
  variants: ProductVariant[];
  specifications: { label: string; value: string }[];
  compatibility?: string[];
  featured: boolean;
  status: "draft" | "published" | "archived";
}
