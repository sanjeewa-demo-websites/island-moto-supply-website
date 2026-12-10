/* eslint-disable @typescript-eslint/no-require-imports */
const assert = require("node:assert/strict");
const { products } = require("../.test-build/catalogue/products.js");
const { categories } = require("../.test-build/catalogue/categories.js");
const { prepareCatalogue } = require("../.test-build/catalogue/validate.js");
const { publicPagePaths } = require("../.test-build/site-config.js");
const { store } = require("../.test-build/store.js");

const base = new URL(process.argv[2] ?? "http://localhost:3000");
const catalogue = prepareCatalogue({ products, categories });

function hasNoindex(html) {
  return (html.match(/<meta\b[^>]*name=["']robots["'][^>]*>/gi) ?? []).some((tag) => /\bnoindex\b/i.test(tag));
}

async function get(path) {
  return fetch(new URL(path, base), {
    redirect: "manual",
    signal: AbortSignal.timeout(15000),
    headers: { accept: "text/html,application/xhtml+xml,image/webp,*/*" },
  });
}

async function htmlPage(path, statuses = [200], allowErrorShell = false) {
  const response = await get(path);
  assert(statuses.includes(response.status), `${path}: HTTP ${response.status}`);
  assert.match(response.headers.get("content-type") ?? "", /text\/html/);
  const html = await response.text();
  assert(allowErrorShell || /<main\b/.test(html), `${path}: missing main landmark`);
  assert(hasNoindex(html), `${path}: demo noindex missing`);
  return html;
}

function verifyHeader(html, path) {
  const header = html.match(/<header\b[^>]*id="top"[^>]*>[\s\S]*?<\/header>/)?.[0];
  assert(header, `${path}: missing storefront header`);
  const nav = header.match(/<nav\b[^>]*aria-label="Main navigation"[^>]*>[\s\S]*?<\/nav>/)?.[0];
  assert(nav, `${path}: missing main navigation`);
  const links = [...nav.matchAll(/<a\b[^>]*href="([^"]+)"/g)].map((match) => match[1]);
  assert.deepEqual(links, ["/", "/shop", "/offers", "/about", "/contact"], `${path}: expected stable page links`);
  assert.doesNotMatch(header, /id="site-search"|aria-label="Search products"/, `${path}: global search should not be in the header`);
}

function verifyFooter(html, path) {
  const footer = html.match(/<footer\b[^>]*>[\s\S]*?<\/footer>/)?.[0];
  assert(footer, `${path}: missing footer`);
  const links = [...footer.matchAll(/<a\b[^>]*href="([^"]+)"/g)].map((match) => match[1]);
  for (const href of ["/shop", "/#categories", "/#featured-products", "/offers", "/about", "/visit-shop", "/contact", "/delivery-returns", "/faq", "/cart"]) {
    assert(links.includes(href), `${path}: missing stable footer link ${href}`);
  }
  assert(!links.some(href => href.includes("category=")), `${path}: category-dependent footer`);
}

async function main() {
  const titles = new Set();
  const publicRoutes = [...publicPagePaths, ...catalogue.products.map((product) => "/shop/" + product.slug)];
  for (const path of publicRoutes) {
    const html = await htmlPage(path);
    verifyHeader(html, path);
    verifyFooter(html, path);
    assert.match(html, /<html\b[^>]*data-scroll-behavior="smooth"/, `${path}: missing smooth-scroll navigation setting`);
    const title = html.match(/<title>(.*?)<\/title>/s)?.[1];
    assert(title, `${path}: missing page title`);
    assert(!titles.has(title), `${path}: duplicate page title`);
    titles.add(title);
    assert.match(html, /<meta\b[^>]*name=["']description["']/i);
    console.log("PAGE", path, "OK");
  }
  for (const path of ["/cart", "/checkout", "/checkout/confirmation"]) {
    const html = await htmlPage(path);
    verifyHeader(html, path);
    verifyFooter(html, path);
    console.log("TRANSACTION", path, "OK");
  }
  const missingPage = await htmlPage("/__storefront-smoke-missing__", [404], true);
  assert(missingPage.includes("We couldn’t find that page."), "Missing page recovery content");
  // Cache Components can stream a 200 shell before discovering an invalid slug.
  const missingProduct = await htmlPage("/shop/__storefront-smoke-missing__", [200, 404], true);
  assert(missingProduct.includes("We couldn’t find that product."), "Missing product recovery content");
  const robots = await get("/robots.txt");
  assert.equal(robots.status, 200);
  const robotsText = await robots.text();
  assert.match(robotsText, /Allow: \//);
  assert.doesNotMatch(robotsText, /Sitemap:/);
  const sitemap = await get("/sitemap.xml");
  assert.equal(sitemap.status, 200);
  const xml = await sitemap.text();
  assert.match(xml, /<urlset\b/);
  assert.doesNotMatch(xml, /<loc>/);
  const images = new Set([
    "/images/store-hero.webp", store.image.src,
    ...catalogue.categories.map((category) => category.image.src),
    ...catalogue.products.flatMap((product) => [
      ...product.images.map((image) => image.src),
      ...product.variants.flatMap((variant) => variant.image ? [variant.image.src] : []),
    ]),
  ]);
  for (const path of images) {
    const response = await get(path);
    assert.equal(response.status, 200, path);
    assert.match(response.headers.get("content-type") ?? "", /^image\//);
    assert((await response.arrayBuffer()).byteLength > 0, path);
  }
  const optimized = await get("/_next/image?url=%2Fimages%2Fstore-hero.webp&w=750&q=75");
  assert.equal(optimized.status, 200, "Next.js image optimization");
  assert.match(optimized.headers.get("content-type") ?? "", /^image\//);
  assert((await optimized.arrayBuffer()).byteLength > 0);
  console.log(`PASS: ${publicRoutes.length} public routes, 3 transaction routes, 2 error routes, demo indexing, ${images.size} image assets and image optimization.`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
