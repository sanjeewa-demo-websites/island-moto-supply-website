"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useId, useState } from "react";
import { availableQuantity, discountLabel, formatPrice, isDiscounted, sellingPrice, variantLabel } from "@/lib/catalogue/pricing";
import { productHref, productImages, selectedVariant } from "@/lib/catalogue/product-details";
import { shopHref } from "@/lib/catalogue/shop-filters";
import type { Category, Product, ProductImage, ProductVariant } from "@/lib/catalogue/types";
import type { StoreDetails } from "@/lib/storefront-types";
import styles from "@/app/shop/[slug]/product.module.css";
import { ProductPurchase } from "./product-purchase";

function ProductGallery({ images, productName }: { images: ProductImage[]; productName: string }) {
  const [active, setActive] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const image = images[active] ?? images[0];

  return (
    <div className={styles.gallery} aria-label={`${productName} images`}>
      <div className={styles.imageFrame} data-zoomed={zoomed}>
        {image ? (
          <>
            <Image src={image.src} alt={image.alt} fill loading="eager"
              sizes="(max-width: 760px) 94vw, (max-width: 1400px) 48vw, 650px" />
            <button type="button" className={styles.zoomButton} aria-pressed={zoomed}
              onClick={() => setZoomed(!zoomed)}>
              <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
                <circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5M7.5 10.5h6" />
                {!zoomed && <path d="M10.5 7.5v6" />}
              </svg>
              {zoomed ? "Zoom out" : "Zoom in"}
            </button>
          </>
        ) : <p className={styles.placeholder}>Product photo unavailable</p>}
      </div>
      {images.length > 1 && (
        <div className={styles.thumbnails} aria-label="Choose product image">
          {images.map((item, index) => (
            <button key={item.src} type="button" aria-pressed={index === active}
              aria-label={`View image ${index + 1}: ${item.alt}`} onClick={() => { setActive(index); setZoomed(false); }}>
              <Image src={item.src} alt="" fill sizes="76px" />
            </button>
          ))}
        </div>
      )}
      {image && <p className={styles.imageCaption}>{images.length > 1 ? `Image ${active + 1} of ${images.length} · ` : ""}Illustrative product photography.</p>}
    </div>
  );
}

interface DetailProps {
  product: Product;
  category?: Category;
  store: StoreDetails;
}

interface ViewProps extends DetailProps {
  variant: ProductVariant;
  pending?: boolean;
  onSelect?: (sku: string) => void;
}

export function ProductDetailView({ product, variant, category, store, pending = false, onSelect }: ViewProps) {
  const optionId = useId();
  const price = sellingPrice(variant);
  const discounted = isDiscounted(variant);
  const saleLabel = discountLabel(variant);
  const available = availableQuantity(variant) > 0;
  const singleColour = new Set(product.variants.map((option) => option.colour)).size === 1;
  const singleSize = new Set(product.variants.map((option) => option.size)).size === 1;
  const sizeOnly = singleColour && !singleSize && product.variants.every((option) => option.size);
  const colourOnly = singleSize && !singleColour && product.variants.every((option) => option.colour);
  const images = productImages(product, variant);

  return (
    <>
      <section className={styles.productGrid} aria-labelledby={`title-${product.id}`}>
        <div className={styles.productIntro}>
          <p className={styles.eyebrow}>{category?.name ?? "Motorcycle gear"}{product.subcategory ? ` / ${product.subcategory}` : ""}</p>
          <h1 id={`title-${product.id}`}>{product.name}</h1>
          <div className={styles.priceBlock} aria-live="polite" aria-atomic="true">
            <div className={styles.prices}>
              <strong className={styles.price}>{formatPrice(price)}</strong>
              {discounted && <s className={styles.oldPrice}>{formatPrice(variant.regularPriceLkr)}</s>}
              {saleLabel && <span className={styles.saleBadge}>{saleLabel}</span>}
            </div>
            {discounted && <p className={styles.savings}>You save {formatPrice(variant.regularPriceLkr - price)}</p>}
            <div className={styles.stockLine}>
              <span className={available ? styles.inStock : styles.outOfStock}><span className={styles.dot} aria-hidden="true" />{available ? "In stock" : "Out of stock"}</span>
              <span className={styles.sku}>SKU: {variant.sku}</span>
            </div>
          </div>
        </div>

        <ProductGallery key={images[0]?.src ?? "no-image"} images={images} productName={product.name} />

        <div className={styles.summary}>
          <p className={styles.description}>{product.description}</p>
          {(product.variants.length > 1 || variant.colour || variant.size || product.brand !== "Unbranded") && (
            <div className={styles.options}>
              {product.variants.length > 1 && (
                <fieldset className={styles.optionGroup} disabled={pending}>
                  <legend>{sizeOnly ? "Choose size" : colourOnly ? "Choose colour" : "Choose option"}</legend>
                  <div className={styles.variantOptions}>
                    {product.variants.map((option, index) => {
                      const optionLabel = sizeOnly ? option.size : colourOnly ? option.colour : variantLabel(option);
                      return (
                        <label key={option.sku} htmlFor={`${optionId}-${index}`} className={styles.variantOption}>
                          <input className="srOnly" id={`${optionId}-${index}`} type="radio" name={optionId}
                            value={option.sku} checked={option.sku === variant.sku} onChange={() => onSelect?.(option.sku)} />
                          <span>{optionLabel}</span>
                          {availableQuantity(option) === 0 && <small>Out of stock</small>}
                        </label>
                      );
                    })}
                  </div>
                </fieldset>
              )}
              {(variant.colour || variant.size || product.brand !== "Unbranded") && (
                <dl className={styles.optionDetails}>
                  {variant.colour && <div><dt>Colour</dt><dd>{variant.colour}</dd></div>}
                  {variant.size && <div><dt>Size</dt><dd>{variant.size}</dd></div>}
                  {product.brand !== "Unbranded" && <div><dt>Brand</dt><dd>{product.brand}</dd></div>}
                </dl>
              )}
            </div>
          )}

          <ProductPurchase key={variant.sku} productId={product.id} variant={variant} pending={pending} />

          {available ? (
            <div className={styles.fulfilment}>
              <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 5h12v12H3zM15 9h4l2 3v5h-6M3 17h2m5 0h5"/><circle cx="7.5" cy="17.5" r="2.5"/><circle cx="18.5" cy="17.5" r="2.5"/></svg>
              <div><strong>{store.delivery}</strong><p>{store.pickup} in {store.location}</p><Link className={styles.deliveryLink} href="/delivery-returns">Delivery &amp; returns</Link></div>
            </div>
          ) : (
            <div className={styles.unavailableNotice}>
              <strong>This option is currently unavailable.</strong>
              <p>{product.variants.some((option) => availableQuantity(option) > 0) ? "Choose another available option or explore similar products." : "Explore other products in the catalogue."}</p>
            </div>
          )}
          <div className={styles.productLinks}>
            <Link className={styles.browseLink} href={shopHref({ category: category?.slug })}>
              <span aria-hidden="true">←</span> {category ? `Browse ${category.name.toLowerCase()}` : "Continue shopping"}
            </Link>
            <Link className={styles.browseLink} href="/contact">Ask about this product <span aria-hidden="true">→</span></Link>
          </div>
        </div>
      </section>

      <div className={styles.detailSections}>
        <section aria-labelledby={`specs-${product.id}`}>
          <h2 id={`specs-${product.id}`}>Product specifications</h2>
          {product.specifications.length ? (
            <dl className={styles.specifications}>
              {product.specifications.map(({ label, value }) => (
                <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
              ))}
            </dl>
          ) : <p className={styles.muted}>No additional specifications listed.</p>}
        </section>
        {product.compatibility?.length ? (
          <section aria-labelledby={`compatibility-${product.id}`}>
            <h2 id={`compatibility-${product.id}`}>Bike compatibility</h2>
            <ul className={styles.compatibility}>
              {product.compatibility.map((note) => <li key={note}>{note}</li>)}
            </ul>
          </section>
        ) : (
          <section aria-labelledby={`product-info-${product.id}`}>
            <h2 id={`product-info-${product.id}`}>Product information</h2>
            <p className={styles.muted}>Compare the listed options and specifications to find the right gear for you and your bike.</p>
            <p className={styles.muted}>Not sure which option is right for you? <Link className={styles.deliveryLink} href="/contact">Ask us a question</Link>.</p>
          </section>
        )}
      </div>
    </>
  );
}

export function ProductDetails({ product, category, store }: DetailProps) {
  const params = useSearchParams();
  const variant = selectedVariant(product, params.get("variant"));

  function selectVariant(sku: string) {
    const href = productHref(product, sku);
    if (href !== window.location.pathname + window.location.search) {
      window.history.replaceState(null, "", href);
    }
  }

  return <ProductDetailView product={product} category={category} store={store} variant={variant} onSelect={selectVariant} />;
}
