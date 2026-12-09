import type { MetadataRoute } from "next";
import { absoluteSiteUrl, siteConfig } from "@/lib/site-config";

export default function robots(): MetadataRoute.Robots {
  return {
    // Allow crawlers to see the noindex directives, including on demo and transaction pages.
    rules: { userAgent: "*", allow: "/" },
    ...(siteConfig.indexable ? { sitemap: absoluteSiteUrl("/sitemap.xml") } : {}),
  };
}
