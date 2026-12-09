/* eslint-disable @typescript-eslint/no-require-imports */
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { products } = require("../.test-build/catalogue/products.js");
const { categories } = require("../.test-build/catalogue/categories.js");
const { prepareCatalogue, validateSettings } = require("../.test-build/catalogue/validate.js");
const { filterShopProducts, defaultShopFilters } = require("../.test-build/catalogue/shop-filters.js");
const { availableQuantity, displayVariant, sellingPrice } = require("../.test-build/catalogue/pricing.js");
const { findProduct, selectedVariant, productHref } = require("../.test-build/catalogue/product-details.js");
const { resolveCart, cartTotals, addCartItem, readCart, serializeCart, consumeCartItems } = require("../.test-build/cart/cart.js");
const { createDemoReceipt, emptyCheckout, deliveryFeeLkr, districts } = require("../.test-build/checkout/checkout.js");
const { readReceipt } = require("../.test-build/checkout/receipt-storage.js");
const { validateEnquiry } = require("../.test-build/support.js");
const { deliveryPolicy, exchangePolicy } = require("../.test-build/store-policy.js");
const { store } = require("../.test-build/store.js");
const { createSiteConfig, absoluteSiteUrl, publicPagePaths } = require("../.test-build/site-config.js");

const fresh = () => structuredClone({ categories, products });
const settings = () => structuredClone({ store, deliveryPolicy, exchangePolicy });
const catalogue = prepareCatalogue(fresh());
const sale = products.find(p => p.id === "commuter-open-face");
const item = { productId: sale.id, sku: sale.variants[0].sku, quantity: 2 };
const identity = { reference: "DEMO-123456789ABC", createdAt: "2026-01-01T00:00:00.000Z" };
const form = { ...emptyCheckout, name: "Demo Rider", phone: "077 123 4567", email: "rider@example.com", district: "Colombo", city: "Sample Town", address: "123 Sample Road" };
const order = { form, items: [item], expectedTotalLkr: 15250 };

test("Public catalogue keeps published products and strips extra CMS fields", () => {
  const data = fresh();
  data.products[0].privateNotes = "private";
  data.products[0].variants[0].costPrice = 200;
  data.products[0].images[0].privateFilename = "private";
  data.categories[0].internalNotes = "private";
  data.products[1].status = "draft";
  data.products[2].status = "archived";
  const result = prepareCatalogue(data);
  assert.equal(result.products.length, products.length - 2);
  assert.equal(findProduct(result.products, data.products[1].slug), undefined);
  assert.equal(findProduct(result.products, data.products[2].slug), undefined);
  assert.ok(!JSON.stringify(result).includes("private"));
  assert.ok(!JSON.stringify(result).includes("costPrice"));
});

test("Malformed published catalogue is rejected before reaching clients", () => {
  for (const mutate of [
    d => d.products[1].id = d.products[0].id,
    d => d.products[1].slug = d.products[0].slug,
    d => d.categories[1].slug = d.categories[0].slug,
    d => d.products[0].variants[1].sku = d.products[0].variants[0].sku,
    d => d.products[0].categorySlug = "missing",
    d => d.products[0].variants = [],
    d => d.products[0].images = [],
    d => d.products[0].images[0].src = "//not-our-image.example/photo.jpg",
    d => d.products[0].variants[0].regularPriceLkr = -1,
    d => d.products[0].variants[0].salePriceLkr = 999999,
    d => d.products[0].variants[0].stockQuantity = 1.5,
  ]) {
    const d = fresh();
    mutate(d);
    assert.throws(() => prepareCatalogue(d), /Invalid storefront data/);
  }
});

test("Catalogue search, variants, offers and stock share price rules", () => {
  const matches = filterShopProducts(catalogue.products, categories, { ...defaultShopFilters, q: "helmet" });
  assert.ok(matches.some(p => p.id === sale.id));
  const offers = filterShopProducts(catalogue.products, categories, { ...defaultShopFilters, offers: true });
  assert.ok(offers.includes(catalogue.products.find(p => p.id === sale.id)));
  assert.equal(sellingPrice(displayVariant(sale, true)), 7450);
  assert.equal(availableQuantity({ ...sale.variants[0], availability: "out-of-stock" }), 0);
  const variant = sale.variants[1];
  assert.equal(selectedVariant(sale, variant.sku).sku, variant.sku);
  assert.ok(productHref(sale, variant.sku).endsWith("?variant=" + variant.sku));
});

test("Cart respects stock, archived items, savings and storage sanitization", () => {
  assert.equal(cartTotals(resolveCart(catalogue.products, [item])).subtotalLkr, 14900);
  assert.equal(cartTotals(resolveCart(catalogue.products, [item])).savingsLkr, 2100);
  assert.ok(addCartItem(catalogue.products, [], { ...item, quantity: 100 }).error);
  assert.ok(cartTotals(resolveCart(catalogue.products.filter(p => p.id !== sale.id), [item])).hasIssues);
  assert.deepEqual(readCart(serializeCart([item])), [item]);
  assert.deepEqual(readCart("not valid"), []);
  assert.deepEqual(consumeCartItems([{ ...item, quantity: 3 }], [item]), [{ ...item, quantity: 1 }]);
});

test("Checkout validates server-side prices, availability, delivery and privacy", () => {
  assert.equal(districts.length, 25);
  for (const district of districts) {
    assert.equal(deliveryFeeLkr("delivery", district, deliveryPolicy), deliveryPolicy.localDistricts.includes(district) ? 350 : 550);
  }
  assert.equal(deliveryFeeLkr("pickup", "", deliveryPolicy), 0);
  assert.equal(deliveryFeeLkr("delivery", "invalid", deliveryPolicy), null);
  const result = createDemoReceipt(catalogue.products, order, identity, deliveryPolicy);
  assert.ok(result.ok);
  assert.equal(result.receipt.totalLkr, 15250);
  assert.deepEqual(readReceipt(JSON.stringify({ version: 1, receipt: result.receipt })), result.receipt);
  assert.ok(!JSON.stringify(result.receipt).includes(form.email));
  assert.ok(!JSON.stringify(result.receipt).includes(form.address));
  for (const bad of [
    { ...order, expectedTotalLkr: 1 },
    { ...order, items: [item, item] },
    { ...order, items: [{ ...item, quantity: 100 }] },
    { ...order, form: { ...form, phone: "invalid" } },
  ]) assert.equal(createDemoReceipt(catalogue.products, bad, identity, deliveryPolicy).ok, false);

  // A merchant-side rate update must reject the previous client quote.
  const updated = { ...deliveryPolicy, localFeeLkr: 400 };
  assert.equal(createDemoReceipt(catalogue.products, order, identity, updated).ok, false);
  const pickup = { ...order, form: { ...form, fulfilment: "pickup", payment: "collection", district: "", city: "", address: "" }, expectedTotalLkr: 14900 };
  assert.equal(createDemoReceipt(catalogue.products, pickup, identity, deliveryPolicy).ok, true);
});

test("Store settings reject invalid fees or district lists; contact form checks input", () => {
  const value = settings();
  value.store.internalPhone = "private";
  assert.equal(validateSettings(value).store.internalPhone, undefined);
  value.deliveryPolicy.localDistricts = ["Not a district"];
  assert.throws(() => validateSettings(value), /delivery districts/);
  const bad = settings();
  bad.deliveryPolicy.localFeeLkr = -1;
  assert.throws(() => validateSettings(bad), /delivery fees/);
  assert.deepEqual(validateEnquiry({ name: "Demo Rider", email: "rider@example.com", topic: "product", message: "Demo product enquiry." }).errors, {});
  assert.equal(Object.keys(validateEnquiry(null).errors).length, 4);
});

test("SEO fails closed, requires a real configured HTTPS origin, and excludes transaction pages", () => {
  assert.deepEqual(createSiteConfig(), { origin: null, indexable: false });
  assert.throws(() => createSiteConfig("", "true"));
  assert.throws(() => createSiteConfig("http://example.com", "true"));
  assert.throws(() => createSiteConfig("https://example.com/path", "true"));
  assert.throws(() => createSiteConfig("https://localhost", "true"));
  assert.equal(createSiteConfig("https://example.com").indexable, false);
  const config = createSiteConfig("https://example.com/", "true");
  assert.equal(absoluteSiteUrl("/shop", config), "https://example.com/shop");
  assert.equal(absoluteSiteUrl("//unexpected.example", config), undefined);
  assert.ok(!publicPagePaths.some(p => p.startsWith("/checkout") || p === "/cart"));
});
