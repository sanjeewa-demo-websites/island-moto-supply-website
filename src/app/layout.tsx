import type { Metadata } from "next";
import localFont from "next/font/local";
import { CartProvider } from "@/components/cart-provider";
import { products } from "@/lib/catalogue/products";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { categories } from "@/lib/catalogue/categories";
import "./globals.css";

const dmSans = localFont({
  src: "./fonts/dm-sans.woff2",
  variable: "--font-sans",
  weight: "100 1000",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Island Moto Supply | Motorcycle Gear & Accessories",
    template: "%s | Island Moto Supply",
  },
  description: "Explore motorcycle helmets, riding gear, bike accessories and care essentials at Island Moto Supply, Sri Lanka.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-LK" className={dmSans.variable}>
      <body>
        <a className="skipLink" href="#main-content">Skip to content</a>
        <CartProvider catalogue={products}>
          <SiteHeader categories={categories} />
          <main id="main-content" tabIndex={-1}>{children}</main>
          <SiteFooter categories={categories} />
        </CartProvider>
      </body>
    </html>
  );
}
