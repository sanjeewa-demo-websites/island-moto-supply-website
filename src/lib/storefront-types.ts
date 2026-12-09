import type { Category, Product, ProductImage } from "./catalogue/types";

export interface StoreDetails {
  name: string;
  location: string;
  hours: { days: string; time: string }[];
  delivery: string;
  pickup: string;
  image: ProductImage;
}

export interface DeliveryPolicy {
  localDistricts: string[];
  localFeeLkr: number;
  otherFeeLkr: number;
  pickupFeeLkr: 0; // This storefront currently offers free pickup.
  localEstimate: string;
  otherEstimate: string;
}

export interface ExchangePolicy {
  requestWindowDays: number;
}

/** Public, serializable fields only. Never include private CMS records or customer data. */
export interface StorefrontSettings {
  store: StoreDetails;
  deliveryPolicy: DeliveryPolicy;
  exchangePolicy: ExchangePolicy;
}

export interface CatalogueSnapshot {
  categories: Category[];
  products: Product[];
}

/** Future Payload adapter maps published documents into these DTOs. */
export interface StorefrontRepository {
  getCatalogue(): Promise<CatalogueSnapshot>;
  getSettings(): Promise<StorefrontSettings>;
}
