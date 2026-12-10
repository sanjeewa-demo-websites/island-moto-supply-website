# Island Moto Supply

A Next.js App Router demonstration storefront for Sri Lankan motorcycle shops. It uses local sample data, a responsive catalogue, product variants and discounts, a persistent cart, validated demo checkout, and customer support pages. No real orders, payments, inventory changes or messages are submitted.

## Run locally

Requires a Node.js version supported by the installed Next.js release (Node.js 24 was used for the final audit). Use npm and the checked-in lockfile.

```sh
npm ci
npm run dev
```

Open http://localhost:3000.

```sh
npm test
npm run lint
npm run build
npm start
```

With the default non-indexable demo running, use a second terminal to run `npm run test:smoke -- http://localhost:3000` for HTTP, asset and metadata checks. See the [final QA and deployment checklist](docs/qa.md).

The app requires a Next.js server runtime for its server actions; it is not a static HTML export.

The Chat 16 portfolio release review is recorded in [the QA and release handoff](docs/qa.md#chat-16--portfolio-demo-release-review-2026-12-10). The locally tested storefront is feature-complete as a demo; validate the chosen hosting environment before publishing, and keep indexing disabled for the fictional store.

## SEO and deployment

Copy `.env.example` to `.env.local` as needed. Leave `SITE_URL` blank for local development. When deployed, set it to the actual public HTTPS origin (without any path). Configure `SITE_INDEXABLE=true` only after reviewing the content and deciding to let search engines index that deployment. The default is **noindex**, which is appropriate for this demo. Rebuild after changing these settings; pages are prerendered.

- Public pages have distinct titles and descriptions, and their canonical and social URLs use the configured deployment origin.
- Product variant links canonicalize to the product route, and filtered catalogue links to the main catalogue or offers route.
- `/robots.txt` permits crawlers to read noindex directives. It advertises the sitemap only when indexing is enabled.
- `/sitemap.xml` lists only public pages and published products when indexing is enabled.
- Cart, checkout and order confirmation always have noindex directives and are never listed in the sitemap. Invalid products render the product-not-found state and noindex; if the Next.js page shell has already streamed, the HTTP status can remain 200 (documented Cache Components behavior).
- Website and breadcrumb structured data are emitted in indexable mode. Merchant-listing product offers, reviews and local business claims are intentionally omitted because this is a fictional shop.

## Development layout

- `src/app`: routes, metadata, and demo server actions.
- `src/components`: responsive UI.
- `src/lib/storefront.ts`: server-side data access boundary.
- `src/lib/storefront-types.ts`: public data contracts for the future CMS adapter.
- `src/lib/catalogue`: seed data, projection, validation, filters and pricing.
- `src/lib/store.ts`, `src/lib/store-policy.ts`: sample business settings.
- `src/lib/cart`, `src/lib/checkout`: isolated shopping and order validation logic.
- `tests`: automated tests of catalogue, settings, pricing, cart, demo checkout and SEO configuration, plus a running-server smoke test.

See [Payload CMS integration plan](docs/payload-integration.md) for the migration and launch checklist.
