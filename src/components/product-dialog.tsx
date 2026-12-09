"use client";

import Image from "next/image";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { displayVariant, formatPrice, isDiscounted, sellingPrice, variantLabel } from "@/lib/catalogue/pricing";
import type { Product } from "@/lib/catalogue/types";
import styles from "./product-dialog.module.css";

export function ProductDialog({ product, initialSku, onClose }: { product: Product; initialSku: string; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [sku, setSku] = useState(initialSku);
  const variant = product.variants.find((option) => option.sku === sku) ?? displayVariant(product);
  const photo = variant.image ?? product.images[0];

  const dismissOnHistory = useEffectEvent(() => {
    dialogRef.current?.close();
    onClose();
  });

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (!dialog.open) dialog.showModal();

    // Close before the router hides a cached route on browser Back/Forward.
    const handleHistory = () => dismissOnHistory();
    window.addEventListener("popstate", handleHistory, true);
    return () => {
      window.removeEventListener("popstate", handleHistory, true);
      if (dialog.open) dialog.close();
    };
  }, []);

  return (
    <dialog ref={dialogRef} className={styles.dialog} onClose={(event) => { if (!event.currentTarget.open) onClose(); }} aria-labelledby="quick-view-title">
      <div className={styles.closeBar}>
        <button className={styles.close} type="button" onClick={() => dialogRef.current?.close()} aria-label="Close product details">×</button>
      </div>
      <div className={styles.grid}>
        <div className={styles.photo}>
          {photo && <Image src={photo.src} alt={photo.alt} fill sizes="(max-width: 700px) 85vw, 350px" />}
        </div>
        <div className={styles.content}>
          <h2 id="quick-view-title">{product.name}</h2>
          <div className={styles.price}>
            <strong>{formatPrice(sellingPrice(variant))}</strong>
            {isDiscounted(variant) && <s>{formatPrice(variant.regularPriceLkr)}</s>}
          </div>
          <p>{product.description}</p>
          {product.variants.length > 1 && (
            <label className={styles.options}>
              Select option
              <select value={sku} onChange={(event) => setSku(event.target.value)}>
                {product.variants.map((option) => (
                  <option key={option.sku} value={option.sku}>
                    {variantLabel(option)}{option.availability === "out-of-stock" ? " — Out of stock" : ""}
                  </option>
                ))}
              </select>
            </label>
          )}
          <div className={styles.availability} aria-live="polite">
            <strong className={variant.availability === "in-stock" ? styles.inStock : styles.outOfStock}>
              {variant.availability === "in-stock" ? "In stock" : "Out of stock"}
            </strong>
            <span>SKU: {variant.sku}</span>
          </div>
          {product.specifications.length > 0 && (
            <dl className={styles.specifications}>
              {product.specifications.map(({ label, value }) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          )}
          {product.compatibility?.map((note) => <p key={note} className={styles.compatibility}>{note}</p>)}
        </div>
      </div>
    </dialog>
  );
}
