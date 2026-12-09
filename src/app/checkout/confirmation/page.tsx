import type { Metadata } from "next";
import { OrderConfirmation } from "@/components/order-confirmation";
import styles from "../checkout.module.css";

export const metadata: Metadata = {
  title: "Demo order confirmation",
  description: "Review the summary of your sample checkout. No real order or payment has been made.",
  robots: { index: false, follow: false },
};

export default function ConfirmationPage() {
  return <div className={`container ${styles.page}`}><OrderConfirmation /></div>;
}
