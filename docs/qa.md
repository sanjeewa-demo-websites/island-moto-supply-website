# Demo storefront quality assurance and handoff

## Run the checks

From the repository root with a compatible Node.js version (the current build was tested on Node.js 24):

```sh
npm ci
npm test
npm run lint
npm run build
npm start
```

While the production server is running, open a second terminal and run:

```sh
npm run test:smoke -- http://localhost:3000
```

Use the actual URL if the demo is hosted elsewhere. This smoke check verifies the stable five-link header with no global search as well. It is deliberately for the default **non-indexable demo** using the local seed catalogue. It checks the HTTP responses and unique metadata of all published product and public page routes, non-indexed transaction pages, not-found routes, robots and sitemap rules, every catalog/store image and a representative optimized image. It uses the existing TypeScript compiler and Node.js built-ins, with no added runtime dependencies.

## Browser audit

The production build was exercised with Chromium automation and axe-core WCAG A/AA rules, including WCAG 2.1 and 2.2 AA tags. The responsive matrix uses these width × height pairs (CSS pixels):

- Phones: 320×720, 360×800, 390×844, 430×932, 600×840, 667×375 (landscape).
- Tablets and breakpoints: 768×1024, 820×1180, 900×900, 901×900, 1023×768, 1024×768, 1050×800, 1051×800, 1120×800, 1121×800, 1150×800.
- Desktops: 1280×800, 1440×900, 1920×1080.

The matrix covers all 16 public routes, the three transaction routes (empty/direct-access states), the two not-found states, and populated cart and checkout states: 460 page/viewport combinations. Automated accessibility and image-decode checks run at 320, 390, 820 and 1440 pixels for each state (92 scans). Additional regression tests exercise:

- Homepage/category navigation, stable page navigation, shop search and mobile menu, skip link, catalogue filters, sort and deep-link/history behavior, invalid filters and empty results.
- All eight product pages, related products, zoom, option changes and unavailable options.
- Multi-variant cart, quantity limits, discounted totals, refresh and cross-tab storage synchronization, stale/tampered cart entries and blocked browser storage.
- Invalid checkout input, delivery and pickup flows, district fees, confirmation and receipt state; no order or payment is sent.
- Contact validation, demo submission/reset, FAQ and policy navigation, consistency of delivery fees.
- Internal navigation, metadata, indexing behavior and expected error recovery.

Also run `npm run dev` and navigate through Home → Browse categories → Bike accessories → Handlebar Phone Mount → cart → checkout → Home → Shop now → catalogue search for “chain care” → Motorcycle Chain Care Kit, with reduced motion disabled. Confirm the product titles and purchase controls load, and check the browser console and dev server for the instant-shell URL-data diagnostic and missing smooth-scroll attribute warning. The product loading boundary must be outside the route-specific `params` read; keep Cache Components and partial prefetching enabled.

Automated WCAG checks are not a claim of formal accessibility conformance. Physical-device and cross-engine Safari/Firefox testing and hosted field performance measurements remain appropriate before a merchant launch.

## Chat 11 navigation and homepage

The header uses the same five stable page links on desktop and mobile: Home, Shop, Offers, About us and Contact. All category discovery remains on the homepage and catalogue. The active route is read within a Suspense boundary, so unknown product routes can still render the navigation shell. Check the menu breakpoint (960/961px), Escape and focus restoration, viewport changes, active-page highlighting, Shop search and the cart badge. The hero is independently constrained to 1840px and retains a stacked layout on small screens. Verify the wider image at 1440–1920px, button wrapping on small phones and the three shopping-information links.

## Performance refinements

Product images and store photographs are local WebP files, with responsive Next.js image delivery; DM Sans is served locally. The demo has no external asset requests in the sampled page loads. The final pass adjusted image size hints to avoid unnecessarily large downloads and reserves initial catalogue loading space to keep the footer out of view during hydration.

Example controlled local Chromium measurements (fresh browser contexts, 390 CSS px wide, device pixel ratio 2; image network transfer in KiB, rounded):

| Page | Before | After |
| --- | ---: | ---: |
| Home | 230 | 214 |
| About | 147 | 94 |
| Visit shop | 70 | 61 |

One desktop catalogue baseline load recorded layout shift (CLS) of 0.0916; after the loading-space adjustment the comparable load recorded 0. The 12 sampled final loads (six routes, two viewport sizes) recorded no visible layout shift. These are local lab observations, not Lighthouse scores or a guarantee of performance on a deployed site.

## Demo deployment checklist

- Use a supported Next.js server runtime. Static export is not supported because checkout and contact use server actions. Test the exact hosting provider/adapter and Node.js version before publishing.
- Run the production build and smoke check against the deployed demo. Recheck checkout and contact flows in the actual deployment.
- Set `SITE_URL` to the real HTTPS deployment origin for absolute canonical and social URLs. Keep `SITE_INDEXABLE=false` for the fictional portfolio demo. Do not publish unverified business claims or enable indexing merely to make the demo accessible.
- Keep the sample content and clear demo labels. The storefront does not collect or persist real orders or enquiries, decrement stock, charge cards, or contact a shop.
- Review actual domain, store contact information, approved return/delivery policies, product data, photography, and privacy requirements before converting the demo into a real shop.
- Connect the CMS, staff authentication, database, order persistence, inventory transactions, real payment and contact channels only when a merchant commissions those integrations. See [Payload integration](payload-integration.md).
- Missing routes have recovery pages and noindex. A missing product may return HTTP 200 or 404 depending on whether the Cache Components shell has already streamed; this is covered by the smoke test and must be revisited with the chosen production data/cache architecture.

This handoff validates a storefront **demo**, not a live retail system. No public deployment was performed as part of the audit.

## Chat 12 category and catalogue scalability

- Confirm the homepage and About category previews show no more than four cards; the featured and offer previews also show at most four cards each. Shop and Offers still provide the full catalogue (12 products per page). The header and footer use only stable links.
- For a catalogue with more than six categories, select any category (including one beyond the preview) from the native category selector, select a subcategory, combine price/stock/search/sort, and check history and pagination. For six or fewer categories, the familiar category buttons remain.
- Check empty categories, zero products, no active offers, very long names, unique normalized subcategories, ordinary and tiny discounts, stock overrides and archived/draft entries. When there are no products, the reserved static-param sample must render not-found, never a fake product.
- Check the product detail contact link, stock badge, sale price, options, quantity, add-to-cart, contact enquiry and footer links. Existing demo checkout and contact remain non-persisting simulations.

Chat 12 verification used an isolated 35-category / 38-product fixture (including an empty category, long labels, a Sinhala subcategory and a tiny discount), plus a completely empty catalogue. Both built and rendered successfully. The larger fixture exercised pagination and category selection at 320, 390, 820 and 1440px; long-name product/breadcrumb wrapping was checked at 320, 390, 760, 820 and 1440px. Fixture data was not included in the demo.

## Chat 13 final storefront audit

The final pass retains the established simple visual design and adds regression coverage for larger future merchant catalogues.

- Responsive matrix: 38 CSS viewport sizes (320–2560px wide, including phone landscape and both sides of the relevant CSS breakpoints), across all 21 route/error states plus six populated or stale transaction states (cart, delivery checkout, pickup checkout, confirmation, stale cart and stale checkout). All 1,026 layout checks and 135 automated axe/image checks at 320, 390, 820, 961 and 1440px passed, with no horizontal overflow, broken images or axe violations. The cart badge must include the visible “99+” string and exact quantity in its accessible name for large carts.
- The browser journeys in the preceding sections were re-exercised, alongside the smoke checks for 16 public pages, three transaction pages, two error routes and 14 local image assets.
- The cart, checkout server action and receipt reader now share the 200-distinct-option and 9,999-per-option bounds (subject to stock). An isolated 201-option fixture confirmed the add-to-cart cap, updates to existing lines, recovery of over-limit stored carts after removal, and blocked checkout until the cart is valid.
- Product names and combined option labels accept up to 250 characters. The isolated fixture confirmed wrapping at 320, 390, 820 and 1440px, successful pickup checkout, and receipt recovery on reload. The actual seed remains unchanged. Unit tests also verify rejection of overlong labels and malformed receipts.
- The demo checkout explicitly requests fictional information and disables requested browser autofill. Browsers may still offer their own autofill controls. No contact details are included in the stored receipt.
- A separate local build with a fictional configured HTTPS origin and indexing enabled verified 16 sitemap entries, canonical consolidation, structured data, private-page noindex and internal links. No public deployment or search engine indexing was performed. Keep indexing disabled for a hosted portfolio demo.
- The root not-found UI no longer imports the entire support-page CSS module. Its small fallback styles live in the shared stylesheet; the production HTML for Home, Shop and Offers no longer preloads unused support CSS. The layout of the recovery page is retained. Next.js still adds a support stylesheet preload at runtime during automatic link prefetch on Shop and Offers; Chromium emits an unused-preload warning if navigation has not occurred after a few seconds. The transferred stylesheet is about 2.6 KiB and is correctly applied upon navigation to About. No application errors were found; normal partial prefetch is retained.
- Twelve final controlled local Chromium performance samples (six routes, 390px/DPR 2 and 1440px/DPR 1) recorded CLS 0, LCP 84–364ms, total network transfer approximately 276–474 KiB and no offsite requests. These localhost observations are not real-world performance scores.

Re-run the unit suite, lint, production build and smoke checks before deployment. The production deployment and real browser/device checks still require the chosen host and devices.

## Chat 14 responsive and touch refinements

- At 760px and below, the product page presents the category, name, price and live availability above the gallery, followed by the description, options and purchase controls. The contained 5:4 image frame is capped at 520px; the desktop side-by-side 1:1 gallery and summary remain. The loading shell uses the same grid areas.
- At 900px and below, checkout displays a compact order-value preview before the form, with a link to the complete summary. The preview distinguishes subtotal before district selection from total after delivery or pickup selection, using the existing checkout calculation. There is still one checkout form and one submit control.
- Catalogue, checkout and contact fields use 16px text on mobile and coarse-pointer displays to reduce the risk of focus zoom. Filter-removal controls, mobile policy links and footer links have 44px minimum touch heights. The narrowest homepage hero uses smaller padding without losing either action.
- Production regression: 38 CSS widths (320–2560px), 27 route and transaction states, 1,026 layout checks and 135 automated axe/image checks passed with no horizontal overflow, broken images or axe violations. Targeted touch-emulated checks covered three product stock/price scenarios at seven widths, including landscape and the 760/761px boundary, mobile/coarse-pointer field sizes and 44px controls, and checkout subtotal, delivery fee, pickup and summary focus behavior. The existing homepage, catalogue, product, cart, checkout and support flows, all 12 unit tests, lint, build and smoke checks passed. The previously documented automatic-prefetch CSS warning remains nonblocking.
- No changes were made to the product data, pricing, inventory, order simulation, dependencies or CMS architecture. Motion refinements are deferred to Chat 15. Chromium emulation is not physical-device testing; Safari/iOS and Firefox remain to be checked before a live merchant launch.
- The isolated 201-option / 250-character-name fixture also passed product wrapping at 320, 390, 760, 761, 820 and 1440px, long-name cart/checkout/receipt wrapping, the distinct-option cap and recovery after removing an over-limit item. The fixture is not included in the storefront.

## Chat 15 motion and interactive feedback

The storefront uses CSS-first, interaction-driven motion rather than general page-load or scroll-reveal effects. Shared timings in `globals.css` are 140ms for color/border feedback, 200ms for interaction motion and 260ms for card imagery. No animation dependency, extra page-loading delay, animation of layout dimensions or autoplay was added.

- On a fine-pointer, hover-capable device, the main homepage button arrow moves slightly and product/category photographs gently scale inside their clipped frames. Hovering never changes card dimensions, and keyboard focus has a visible outline without requiring hover. Touch-only devices do not receive the decorative image or arrow movement; tap highlights are restored.
- The mobile menu icon transitions between its menu/close shapes. Opening the menu, catalogue filters or FAQ answers uses a short content movement, without fading readable text. Closing remains immediate; hidden controls are removed from keyboard navigation and existing focus behavior is retained.
- Product gallery zoom is still an explicit, reversible action. Product option and checkout choice styles communicate selection; successful add-to-cart feedback has a small check mark that can replay after another successful addition. Error messages appear without decorative animation, and the live status container remains present.
- Checkout and enquiry submission show the existing validating text with an accessible busy state and a decorative indicator. The indicator makes at most three rotations (2.4 seconds); the text and disabled control remain until validation is finished. Confirmation and enquiry success check marks animate briefly. Error, success and return-to-form focus is applied after React commits the relevant panel, not scheduled before an asynchronous response has rendered.
- With `prefers-reduced-motion: reduce`, all transition durations are zero, decorative animations and hover transforms are disabled, and scrolling is immediate. All controls remain functional, including the user-requested image zoom (instant). Check switching the preference while a disclosure is open, and verify reduced motion while a server response is pending.
- Test both motion preferences, keyboard navigation, touch emulation, repeated successful cart additions, invalid forms, delayed checkout/contact responses, duplicate-submit prevention and focus after validation/confirmation/reset. No real order or enquiry is sent.
- Final production verification: all 1,026 layout checks across 38 viewport sizes and 27 route/transaction states, and all 135 automated axe/image checks passed. Desktop hover/focus, repeated cart feedback, gallery zoom, mobile menu/filter/FAQ behavior, delayed form submissions and focus recovery passed with normal and reduced motion. Touch-only emulation and a live reduced-motion preference change passed. Unit tests (12/12), lint, production build, smoke checks and the preceding shopping/support browser journeys also passed. The previously documented Next.js prefetch CSS warning remains nonblocking. Physical devices and additional browser engines still require separate testing.

## Chat 16 — portfolio demo release review (2026-12-10)

**Disposition:** the storefront is feature-complete for the agreed portfolio demonstration and passed the local production release review. No further visual or commerce-code changes were needed in this pass. This is not certification of a live retail system or a deployed host.

### Verified against the final storefront

| Check | Result |
| --- | --- |
| Reproducible install | A fresh checkout of the tracked files installed with `npm ci` using the committed lockfile (Node.js 24.22.3). |
| Static checks and production build | ESLint, all 12 commerce tests, and Next.js production build passed on the working copy and fresh install. |
| Dependency audit | `npm audit` reported zero known vulnerabilities at the time of the audit. This is not a comprehensive security assessment or a guarantee against future advisories. |
| Routes, assets and indexing smoke test | 16 public routes, three transaction routes, two error routes and 14 image assets passed. |
| Responsive layout and image/accessibility audit | 1,026 checks across 38 CSS viewport sizes (320–2560px) and 27 route/transaction/error states; 135 automated axe/image checks; no horizontal overflow, broken images or automated accessibility violations. |
| Visual review | Mobile and desktop screenshots on the homepage, Shop, Offers, product, About, contact and transaction pages retained the established color palette, typography, layout and information hierarchy. |
| Functional journeys | Navigation, filtering/search/sort, product variants and availability, repeated cart additions, quantity/stock bounds, cart persistence and recovery, pickup/delivery pricing, demo order and receipt, contact validation, FAQs and policy links passed. |
| Interaction and accessibility | Normal/reduced-motion modes, touch-only emulation, keyboard focus, mobile disclosures, image zoom, delayed submissions, focus recovery and disabled pending controls passed. |
| SEO | All 16 public pages have distinct metadata and internal links resolve. A local default demo and configured HTTPS-origin demo remain noindex; configured canonical/social URLs were verified. A separate indexable fixture produced 16 sitemap URLs, public canonical metadata and website/breadcrumb structured data while transaction and error pages remained noindex. No public indexing or deployment occurred. |

### Controlled performance observations

Fresh Chromium contexts; production server on localhost, normal motion, 390px/DPR 2 and 1440px/DPR 1. Across six routes at both widths, LCP was **88–280ms**, transfer was approximately **276–475 KiB**, CLS was **0** and no offsite requests were observed. These local observations were not Lighthouse scores.

A separate mobile lab simulation (390px/DPR 2, 1.6 Mbps download, 0.75 Mbps upload, 150ms latency, 4× CPU slowdown) recorded:

| Page | LCP | CLS | Network transfer |
| --- | ---: | ---: | ---: |
| Home | 1.48s | 0 | 341 KiB |
| Shop | 2.58s | 0 | 254 KiB |
| Full-face helmet | 0.85s | 0 | 261 KiB |
| Offers | 2.46s | 0 | 235 KiB |

The catalogue was the slowest of these individual simulation samples. No page overflow or external requests were detected in the simulated runs. Do not substitute these observations for hosted measurements, real mobile-network behavior, INP or field Core Web Vitals.

### Known nonblocking observations and launch gates

- The fresh dependency installation still emits peer-resolution warnings from the original ESLint 10 setup: several lint plugins shipped by `eslint-config-next` declare peer support through ESLint 9. Installation, lint and build passed. The tested lockfile was retained rather than changing toolchain versions solely to suppress these warnings. Review compatible plugin/toolchain versions during a planned dependency maintenance cycle.
- The previously documented Next.js automatic stylesheet prefetch warning remains on Shop/Offers; browser regressions found no application errors. Deliberate 404 testing produces the expected missing-resource console message. Missing product pages can stream with HTTP 200 and noindex, as described above.
- Actual Safari/iOS and Firefox testing, independent accessibility review, the chosen host's runtime/adapter behavior and hosted performance remain unverified. The automated findings are not formal accessibility conformance.
- The site is a fictional shop. Cart and demo receipts use browser storage; customer details are not persisted by the demo action. No actual payment, order, stock mutation or enquiry delivery occurs. Before a merchant launch, implement the [Payload integration plan](payload-integration.md) and validate verified content, inventory, secure order processing, payments, privacy/policies and real contact channels.

### Portfolio release procedure

1. Review the final `dev` branch in the local site. Use `npm ci`, `npm run lint`, `npm test` and `npm run build` with a compatible Node.js runtime. Run `npm start` and `npm run test:smoke -- http://localhost:3000` in separate terminals.
2. When a demo hosting provider is selected, build with the real HTTPS `SITE_URL` (origin only) and `SITE_INDEXABLE=false`. Use a server runtime/adapter supporting this installed Next.js version, Cache Components, image optimization and server actions. Do not use static export. Test that exact host before promoting a deployment branch.
3. On the actual hosted URL, verify `noindex`, social metadata, image optimization, navigation and the full demo checkout/contact flows, using fictional details only. Use the production smoke test with that HTTPS URL. Check on a physical phone and supported additional browsers.
4. Keep the footer and transaction demo disclosures, sample contact details and indexing restrictions. Link the published demo from the portfolio only after the hosted checks pass. Re-run the dependency audit for each release.

No CMS was installed, no production hosting configuration was modified, and no deployment or branch promotion was performed in Chat 16.
