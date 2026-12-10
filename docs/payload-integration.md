# Future Payload CMS integration

This is a design and implementation handoff, not an installed CMS. The storefront currently runs without a database or admin account. Do not create one until a merchant needs a production installation.

## Existing integration boundary

`src/lib/storefront.ts` implements the server-only `StorefrontRepository` contract with local seed data. `getCatalogue()` and `getStorefrontSettings()` validate and project the public fields before consumers receive them. The homepage, category links, catalogue, offers, product detail, sitemap, cart context, checkout action, support pages and shop information use these functions. The header and footer intentionally use stable page routes, independent of merchant-defined categories. Homepage and About previews show up to four categories in repository order; featured and offer previews show up to four published products each. Every category remains selectable on Shop/Offers; catalogues with more than six categories use a compact native select. Supply categories in merchant-chosen order. Unique normalized subcategory names are required within a category. The empty catalogue is supported, with a reserved not-found static-param sample for Cache Components. Pricing, filters, validation and cart operations are independent of the data source. No CMS SDK or credentials belong in client bundles.

## Proposed data model

| Payload collection/global | Owner controls / essential fields |
|---|---|
| Categories | Name, slug (unique), description, subcategories, media, order |
| Products | Stable public ID (unique), slug (unique), name, brand, category relationship, subcategory, description, images, specifications, compatibility, featured, draft/published/archived status |
| Product variants (initially array within Product) | Globally unique stable SKU, size, colour, regular price LKR, optional sale price LKR, manual stock availability, stock quantity, image |
| Media | File and alternative text; vetted storage and permitted image origin |
| Store settings (global) | Store name, approved address, hours, verified contact channels, delivery and pickup settings, district rates and estimates, approved exchange/returns policy |
| Content (globals or collection) | Homepage hero, about text, FAQ groups, contact information, page SEO |
| Users | Authenticated merchant staff, restricted admin/editor roles |
| Orders (later, private) | Order reference, status, customer details, immutable order lines and quoted amounts, fulfilment, payment status, creation and update time |
| Enquiries (later, private) | Contact, topic, message, status, creation time, retention and restricted staff access |

Keep public IDs and SKUs stable through migration so stored carts resolve; never reuse a SKU for a different variant. Archive rather than hard-delete records needed by order history, and preserve existing slugs or add redirects. Manual out-of-stock overrides must win over quantity. Validate prices (LKR, at most two decimal places), unique IDs and SKUs, media, category relationships and inventory on writes. The public read boundary also checks mapped data. The demo contract caps per-unit prices at Rs. 8 million to keep cart cent calculations within safe integer bounds. Keep product names and combined colour/size labels within 250 characters, and maintain consistent client, server and receipt limits (200 distinct cart options and 9,999 units per option, further limited by stock). Validate these at the write boundary. Older over-limit carts retain recoverable entries and must be reduced before checkout. Revisit these limits for wholesale use and use database decimal/integer monetary representation as needed.

## Migration sequence

1. Confirm the chosen Payload release, supported Next.js/runtime versions and host (current site uses Next.js 16.5.1 with Cache Components). Do not upgrade or install blindly.
2. Add a merchant database, secrets and media storage; configure collections, global settings and staff authentication/authorization. Keep admin and private orders/enquiries restricted, with no public write routes.
3. Seed the sample catalogue as a development fixture. Replace it with verified merchant records, approved policies and real media before launch. Map explicit public fields to the existing contracts, resolving category relationships and upload references; validate at the write boundary and public read boundary.
4. Implement the repository with Payload's Local API on the server. Use `overrideAccess: false` for public reads and appropriate read ACLs; query only published products and necessary fields, paginate until the required records are fetched. Payload's Local API bypasses ACLs by default, so never rely on that default. See [Local API](https://payloadcms.com/docs/local-api/overview) and [access control](https://payloadcms.com/docs/local-api/access-control).
5. Keep initial demo behavior unchanged while replacing reads. For a growing catalogue, implement server-side paginated filters and SKU lookup rather than sending the whole catalogue to clients. Replace public stock counts with display-safe limits if merchant policy requires that. Use verified image origins in Next.js image configuration; the current projection expects local /images/ or /media/ assets.
6. Configure cache/invalidation with the installed Next.js version. Published updates must invalidate the catalogue, product pages, layout/cart data, support pages and sitemap as appropriate. Checkout must read authoritative price and stock, not a stale storefront cache. Handle deleted/repriced cart variants and changed delivery fees; fail closed if the CMS is unavailable rather than reverting to fictional seed prices.
7. Build production order submission separately: server-side authorization and validation, atomic stock reservation/deduction, idempotency keys against duplicate submission, immutable order/price snapshots, order statuses, notifications, and payment-provider verification/refunds. The current demo action does none of these.
8. Restore appropriate address/contact autofill tokens for the real checkout after reviewing privacy and accessibility requirements (the demo discourages entering real personal information and requests that browsers not autofill). Connect a verified enquiry destination and implement spam protection/rate limits, data minimization, retention, audit controls and the merchant's actual privacy/returns terms.
9. Test staff access, concurrent stock updates, invalid/draft records, media, sitemap, cart persistence and whole purchase flow on a staging deployment. Configure the real `SITE_URL`, review indexing and verify Search Console after release. Add Product/Offer rich results only once actual purchasable products and their price/availability are represented accurately; never fabricate reviews, ratings or merchant identity.

## What Chat 9 intentionally does not include

Payload installation, database migrations, inventory writes, admin dashboard, real order collection, payments, courier APIs and contact delivery. These are client-dependent work, not prerequisites for presenting this demo.
