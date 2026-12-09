"use client";

import styles from "./quantity-stepper.module.css";

interface QuantityStepperProps {
  quantity: number;
  min?: number;
  max: number;
  disabled?: boolean;
  label: string;
  onChange: (quantity: number) => void;
}

export function QuantityStepper({ quantity, min = 1, max, disabled, label, onChange }: QuantityStepperProps) {
  return (
    <div className={styles.stepper} role="group" aria-label={label}>
      <button type="button" aria-label={`Decrease ${label.toLowerCase()}`} disabled={disabled || quantity <= min}
        onClick={() => onChange(quantity - 1)}>−</button>
      <span>{quantity}</span>
      <button type="button" aria-label={`Increase ${label.toLowerCase()}`} disabled={disabled || quantity >= max}
        onClick={() => onChange(quantity + 1)}>+</button>
    </div>
  );
}
