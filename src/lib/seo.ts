import "server-only";

import type { Metadata } from "next";
import type { ProductImage } from "./catalogue/types";
import { absoluteSiteUrl, siteConfig, siteName, homeTitle } from "./site-config";

const defaultImage: ProductImage = {
  src: "/images/store-hero.webp",
  alt: "Motorcycle helmet, riding gloves and accessories displayed at the illustrative Island Moto Supply shop",
};

/** One canonical per public page. Filter and variant query URLs consolidate to their base route. */
export function publicPageMetadata(path: string, title: string, description: string, image = defaultImage): Metadata {
  const url = absoluteSiteUrl(path);
  const imageUrl = absoluteSiteUrl(image.src);
  const fullTitle = path === "/" ? homeTitle : `${title} | ${siteName}`;
  return {
    title: path === "/" ? { absolute: homeTitle } : title,
    description,
    robots: { index: siteConfig.indexable, follow: true },
    ...(url ? { alternates: { canonical: url } } : {}),
    openGraph: {
      title: fullTitle,
      description,
      type: "website",
      siteName,
      locale: "en_LK",
      ...(url ? { url } : {}),
      ...(imageUrl ? { images: [{ url: imageUrl, alt: image.alt }] } : {}),
    },
    twitter: {
      card: imageUrl ? "summary_large_image" : "summary",
      title: fullTitle,
      description,
      ...(imageUrl ? { images: [{ url: imageUrl, alt: image.alt }] } : {}),
    },
  };
}

export function websiteSchema() {
  const url = absoluteSiteUrl("/");
  return url && siteConfig.indexable ? {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: siteName,
    url,
  } : null;
}

export function breadcrumbSchema(items: { name: string; path: string }[]) {
  if (!siteConfig.origin || !siteConfig.indexable) return null;
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteSiteUrl(item.path),
    })),
  };
}
