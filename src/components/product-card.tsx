import Image from "next/image";
import Link from "next/link";
import { productHref } from "@/lib/catalogue/product-details";
import { discountLabel, displayVariant, displayVariants, formatPrice, isDiscounted, isInStock, sellingPrice } from "@/lib/catalogue/pricing";
import type { Product } from "@/lib/catalogue/types";
import styles from "./product-card.module.css";

interface ProductCardProps {
  product: Product;
  categoryName: string;
  offersOnly?: boolean;
  imageSizes?: string;
}

export function ProductCard({ product, categoryName, offersOnly = false, imageSizes = "(max-width: 1050px) 46vw, (max-width: 1400px) 23vw, 317px" }: ProductCardProps) {
  const variant = displayVariant(product, offersOnly);
  const available = isInStock(product);
  const discounted = isDiscounted(variant);
  const price = sellingPrice(variant);
  const hasPriceRange = displayVariants(product, offersOnly).some((option) => sellingPrice(option) !== price);
  const photo = variant.image ?? product.images[0];
  const saleLabel = discountLabel(variant);

  return (
    <article className={styles.card}>
      <Link className={styles.productButton} href={productHref(product, variant.sku)}>
        <span className="srOnly">View details for </span>
        <span className={styles.imageFrame}>
          {photo && <Image src={photo.src} alt="" fill sizes={imageSizes} />}
          {saleLabel && <span className={styles.discount}>{saleLabel}</span>}
        </span>
        <span className={styles.content}>
          <span className={styles.category}>{categoryName}</span>
          <span className={styles.name}>{product.name}</span>
          <span className={styles.prices}>
            <span className={styles.price}>{hasPriceRange && <small>From </small>}{formatPrice(price)}</span>
            {discounted && <s>{formatPrice(variant.regularPriceLkr)}</s>}
          </span>
          <span className={styles.bottom}>
            <span className={available ? styles.available : styles.unavailable}>
              <span className={styles.stockDot} aria-hidden="true" />{available ? "In stock" : "Out of stock"}
            </span>
            <span className={styles.details} aria-hidden="true"><span>Details</span> <span className={styles.arrow}>→</span></span>
          </span>
        </span>
      </Link>
    </article>
  );
}
