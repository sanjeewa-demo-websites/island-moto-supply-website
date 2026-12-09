import type { MetadataRoute } from "next";
import { getCatalogue } from "@/lib/storefront";
import { absoluteSiteUrl, publicPagePaths, siteConfig } from "@/lib/site-config";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!siteConfig.indexable) return [];
  const { products } = await getCatalogue();
  const paths = [...publicPagePaths, ...products.map((product) => `/shop/${product.slug}`)];
  return paths.map((path) => ({ url: absoluteSiteUrl(path)! }));
}
