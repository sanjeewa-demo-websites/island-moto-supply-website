import "server-only";

import { categories } from "./catalogue/categories";
import { products } from "./catalogue/products";
import { prepareCatalogue, validateSettings } from "./catalogue/validate";
import { store } from "./store";
import { deliveryPolicy, exchangePolicy } from "./store-policy";
import type { StorefrontRepository } from "./storefront-types";

// The demo adapter is deliberately dependency-free. Replace its implementation with
// a server-side Payload adapter after the merchant and their database are configured.
const repository: StorefrontRepository = {
  async getCatalogue() {
    return { categories, products };
  },
  async getSettings() {
    return { store, deliveryPolicy, exchangePolicy };
  },
};

export async function getCatalogue() {
  return prepareCatalogue(await repository.getCatalogue());
}

export async function getStorefrontSettings() {
  return validateSettings(await repository.getSettings());
}
