import Image from "next/image";
import { displayVariant, displayVariants, formatPrice, isDiscounted, isInStock, sellingPrice } from "@/lib/catalogue/pricing";
import type { Product } from "@/lib/catalogue/types";
import styles from "./product-card.module.css";

interface ProductCardProps {
  product: Product;
  categoryName: string;
  onSelect: (product: Product, sku: string) => void;
  offersOnly?: boolean;
  imageSizes?: string;
}

export function ProductCard({ product, categoryName, onSelect, offersOnly = false, imageSizes = "(max-width: 1050px) 46vw, (max-width: 1400px) 23vw, 317px" }: ProductCardProps) {
  const variant = displayVariant(product, offersOnly);
  const available = isInStock(product);
  const discounted = isDiscounted(variant);
  const price = sellingPrice(variant);
  const hasPriceRange = displayVariants(product, offersOnly).some((option) => sellingPrice(option) !== price);
  const photo = variant.image ?? product.images[0];
  const savings = discounted ? Math.round((1 - price / variant.regularPriceLkr) * 100) : 0;

  return (
    <article className={styles.card}>
      <button className={styles.productButton} onClick={() => onSelect(product, variant.sku)} type="button" aria-haspopup="dialog">
        <span className="srOnly">View details for </span>
        <span className={styles.imageFrame}>
          {photo && <Image src={photo.src} alt="" fill sizes={imageSizes} />}
          {discounted && <span className={styles.discount}>Save {savings}%</span>}
        </span>
        <span className={styles.content}>
          <span className={styles.category}>{categoryName}</span>
          <span className={styles.name}>{product.name}</span>
          <span className={styles.prices}>
            <span className={styles.price}>{hasPriceRange && <small>From</small>}{formatPrice(price)}</span>
            {discounted && <s>{formatPrice(variant.regularPriceLkr)}</s>}
          </span>
          <span className={styles.bottom}>
            <span className={available ? styles.available : styles.unavailable}>
              {available ? "In stock" : "Out of stock"}
            </span>
            <span className={styles.arrow} aria-hidden="true">→</span>
          </span>
        </span>
      </button>
    </article>
  );
}
