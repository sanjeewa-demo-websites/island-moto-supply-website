/* eslint-disable @typescript-eslint/no-require-imports */
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { products } = require("../.test-build/catalogue/products.js");
const { categories } = require("../.test-build/catalogue/categories.js");
const { prepareCatalogue, validateSettings } = require("../.test-build/catalogue/validate.js");
const { filterShopProducts, defaultShopFilters, readShopFilters, shopHref, subcategorySlug, SHOP_PAGE_SIZE } = require("../.test-build/catalogue/shop-filters.js");
const { availableQuantity, discountLabel, displayVariant, sellingPrice } = require("../.test-build/catalogue/pricing.js");
const { categoryPreview, homeSelection, CATEGORY_PREVIEW_LIMIT, PRODUCT_PREVIEW_LIMIT, CATEGORY_BUTTON_LIMIT } = require("../.test-build/catalogue/home-selection.js");
const { findProduct, selectedVariant, productHref } = require("../.test-build/catalogue/product-details.js");
const { resolveCart, cartTotals, addCartItem, readCart, serializeCart, consumeCartItems, removeCartItem, CART_MAX_LINES, CART_LINE_LIMIT_MESSAGE } = require("../.test-build/cart/cart.js");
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
    d => d.categories[0].subcategories = ["Full face", "Full-face"],
    d => d.categories[0].subcategories = ["!!!"],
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

test("Growing catalogue stays bounded on homepage and all categories remain browsable", () => {
  const data = fresh();
  const exampleCategory = { ...data.categories[0], subcategories: [] };
  const exampleProduct = { ...data.products[0], subcategory: undefined, featured: true };
  for (let i = 0; i < 30; i++) {
    const slug = `extra-${i}`;
    data.categories.push({ ...exampleCategory, slug, name: `Category ${i}` });
    data.products.push({
      ...exampleProduct, id: slug, slug, name: `Extra ${i}`, categorySlug: slug,
      variants: [{ ...exampleProduct.variants[0], sku: `EXTRA-${i}`, availability: "in-stock", stockQuantity: 5, salePriceLkr: 100 }],
    });
  }
  const large = prepareCatalogue(data);
  assert.ok(large.categories.length > CATEGORY_BUTTON_LIMIT);
  assert.equal(categoryPreview(large.categories).length, CATEGORY_PREVIEW_LIMIT);
  assert.deepEqual(categoryPreview(large.categories).map(c => c.slug), categories.map(c => c.slug));
  const preview = homeSelection(large.products);
  assert.equal(preview.products.length, PRODUCT_PREVIEW_LIMIT);
  assert.equal(preview.offers.length, PRODUCT_PREVIEW_LIMIT);
  assert.equal(preview.productCount, 34);
  assert.equal(preview.offerCount, 34);
  assert.equal(homeSelection(large.products, undefined, true).productCount, 38);
  assert.equal(homeSelection(large.products, "extra-29").products[0].slug, "extra-29");
  const filters = readShopFilters(new URLSearchParams("category=extra-29"), large.categories);
  assert.equal(shopHref(filters), "/shop?category=extra-29");
  assert.equal(filterShopProducts(large.products, large.categories, filters)[0].slug, "extra-29");
  const all = filterShopProducts(large.products, large.categories, defaultShopFilters);
  assert.equal(all.length, 38);
  assert.equal(all.slice(SHOP_PAGE_SIZE, SHOP_PAGE_SIZE * 2).length, 12);
  const empty = prepareCatalogue({ categories: [], products: [] });
  assert.deepEqual(categoryPreview(empty.categories), []);
  assert.deepEqual(homeSelection(empty.products), { products: [], productCount: 0, offers: [], offerCount: 0 });
});

test("Offer preview excludes draft, archived and unavailable discounts, handles small savings", () => {
  const available = { ...sale, featured: true };
  const unavailable = { ...sale, featured: true, id: "unavailable", variants: sale.variants.map(v => ({ ...v, availability: "out-of-stock" })) };
  const draft = { ...sale, id: "draft", status: "draft", featured: true };
  const archived = { ...sale, id: "archived", status: "archived", featured: true };
  const selection = homeSelection([available, unavailable, draft, archived]);
  assert.deepEqual(selection.products.map(p => p.id), [available.id, unavailable.id]);
  assert.deepEqual(selection.offers.map(p => p.id), [available.id]);
  assert.equal(discountLabel(sale.variants[0]), "Save 12%");
  assert.equal(discountLabel({ regularPriceLkr: 1000, salePriceLkr: 999 }), "On sale");
  assert.equal(discountLabel({ regularPriceLkr: 1000 }), null);
});

test("Non-Latin subcategories have distinct shareable URL filters", () => {
  const data = fresh();
  const subcategory = "අමතර කොටස්";
  data.categories[0].subcategories.push(subcategory, "හිස්වැසුම්");
  data.products[0].subcategory = subcategory;
  const prepared = prepareCatalogue(data);
  assert.notEqual(subcategorySlug(subcategory), "");
  assert.notEqual(subcategorySlug(subcategory), subcategorySlug("හිස්වැසුම්"));
  const href = shopHref({ category: prepared.categories[0].slug, subcategory: subcategorySlug(subcategory) });
  const filters = readShopFilters(new URL(href, "https://example.com").searchParams, prepared.categories);
  assert.equal(filterShopProducts(prepared.products, prepared.categories, filters)[0].id, prepared.products[0].id);
});

test("Cart, server checkout and stored receipts agree on the maximum number of distinct options", () => {
  const data = fresh();
  const product = data.products[0];
  product.variants = Array.from({ length: CART_MAX_LINES + 1 }, (_, i) => ({
    ...product.variants[0], sku: `QA-${i}`, size: `Option ${i}`, availability: "in-stock",
    stockQuantity: 10, regularPriceLkr: 1000, salePriceLkr: undefined,
  }));
  const prepared = prepareCatalogue(data).products;
  const items = product.variants.map(v => ({ productId: product.id, sku: v.sku, quantity: 1 }));
  const valid = items.slice(0, CART_MAX_LINES);
  assert.deepEqual(addCartItem(prepared, valid.slice(0, -1), valid.at(-1)).items, valid);
  const blocked = addCartItem(prepared, valid, items.at(-1));
  assert.equal(blocked.error, CART_LINE_LIMIT_MESSAGE);
  assert.deepEqual(blocked.items, valid);
  const updated = addCartItem(prepared, valid, valid[0]);
  assert.equal(updated.error, undefined);
  assert.equal(updated.items[0].quantity, 2);
  const recovered = readCart(serializeCart(items));
  assert.deepEqual(recovered, items);
  const totals = cartTotals(resolveCart(prepared, recovered));
  assert.equal(totals.tooManyLines, true);
  assert.equal(totals.hasUnavailableItems, false);
  assert.equal(totals.hasIssues, true);
  assert.equal(cartTotals(resolveCart(prepared, removeCartItem(recovered, items.at(-1)))).hasIssues, false);
  const pickup = { ...form, fulfilment: "pickup", payment: "collection", district: "", city: "", address: "" };
  const request = { form: pickup, items: valid, expectedTotalLkr: CART_MAX_LINES * 1000 };
  const result = createDemoReceipt(prepared, request, identity, deliveryPolicy);
  assert.ok(result.ok);
  assert.deepEqual(readReceipt(JSON.stringify({ version: 1, receipt: result.receipt })), result.receipt);
  assert.deepEqual(createDemoReceipt(prepared, { ...request, items }, identity, deliveryPolicy), { ok: false, message: CART_LINE_LIMIT_MESSAGE });
});

test("Maximum catalogue name and combined option label survive receipt recovery", () => {
  const data = fresh();
  const product = data.products[0];
  product.name = "N".repeat(250);
  product.variants[0].colour = "C".repeat(100);
  product.variants[0].size = "S".repeat(147);
  const prepared = prepareCatalogue(data).products;
  const items = [{ productId: product.id, sku: product.variants[0].sku, quantity: 1 }];
  const pickup = { ...form, fulfilment: "pickup", payment: "collection", district: "", city: "", address: "" };
  const expectedTotalLkr = cartTotals(resolveCart(prepared, items)).subtotalLkr;
  const result = createDemoReceipt(prepared, { form: pickup, items, expectedTotalLkr }, identity, deliveryPolicy);
  assert.ok(result.ok);
  assert.equal(result.receipt.items[0].name.length, 250);
  assert.equal(result.receipt.items[0].option.length, 250);
  assert.deepEqual(readReceipt(JSON.stringify({ version: 1, receipt: result.receipt })), result.receipt);
  for (const mutate of [
    d => d.products[0].name += "X",
    d => d.products[0].variants[0].size += "X",
    d => d.products[0].variants[0].size = 123,
  ]) {
    const bad = structuredClone(data);
    mutate(bad);
    assert.throws(() => prepareCatalogue(bad), /Invalid storefront data/);
  }
  for (const mutate of [
    r => r.reference = "INVALID",
    r => r.payment = "cash-on-delivery",
    r => r.totalLkr += 1,
    r => r.items[0].name += "X",
    r => r.items[0].option += "X",
  ]) {
    const receipt = structuredClone(result.receipt);
    mutate(receipt);
    assert.equal(readReceipt(JSON.stringify({ version: 1, receipt })), null);
  }
});
