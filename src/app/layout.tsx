import type { Metadata } from "next";
import localFont from "next/font/local";
import { CartProvider } from "@/components/cart-provider";
import { getCatalogue, getStorefrontSettings } from "@/lib/storefront";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { siteConfig, siteName, homeTitle, homeDescription } from "@/lib/site-config";
import "./globals.css";

const dmSans = localFont({
  src: "./fonts/dm-sans.woff2",
  variable: "--font-sans",
  weight: "100 1000",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: homeTitle,
    template: `%s | ${siteName}`,
  },
  description: homeDescription,
  ...(siteConfig.indexable ? {} : { robots: { index: false, follow: true } }),
  ...(siteConfig.origin ? { metadataBase: new URL(siteConfig.origin) } : {}),
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const [{ categories, products }, { store }] = await Promise.all([getCatalogue(), getStorefrontSettings()]);
  return (
    <html lang="en-LK" data-scroll-behavior="smooth" className={dmSans.variable}>
      <body>
        <a className="skipLink" href="#main-content">Skip to content</a>
        <CartProvider catalogue={products}>
          <SiteHeader categories={categories} />
          <main id="main-content" tabIndex={-1}>{children}</main>
          <SiteFooter categories={categories} store={store} />
        </CartProvider>
      </body>
    </html>
  );
}
