export const siteName = "Island Moto Supply";
export const homeTitle = `${siteName} | Motorcycle Gear & Accessories`;
export const homeDescription = "Explore motorcycle helmets, riding gear, bike accessories and care essentials at Island Moto Supply, Sri Lanka.";

export interface SiteConfig {
  origin: string | null;
  indexable: boolean;
}

/** Deployment configuration, not a guessed hostname or a client-controlled request header. */
export function createSiteConfig(rawUrl?: string, rawIndexable?: string): SiteConfig {
  const value = rawUrl?.trim();
  if (!value) {
    if (rawIndexable === "true") throw new Error("Set SITE_URL to your public HTTPS origin before enabling indexing.");
    return { origin: null, indexable: false };
  }
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error("SITE_URL must be a valid HTTPS origin.");
  }
  if (url.protocol !== "https:" || url.username || url.password || url.pathname !== "/" || url.search || url.hash) {
    throw new Error("SITE_URL must be a public HTTPS origin without a path, credentials, query or fragment.");
  }
  if (rawIndexable === "true" && (url.hostname === "localhost" || url.hostname.endsWith(".localhost") || url.hostname.endsWith(".local") || url.hostname === "127.0.0.1" || url.hostname === "[::1]")) {
    throw new Error("Search indexing requires a public hostname.");
  }
  return { origin: url.origin, indexable: rawIndexable === "true" };
}

export const siteConfig = createSiteConfig(process.env.SITE_URL, process.env.SITE_INDEXABLE);

export const publicPagePaths = ["/", "/shop", "/offers", "/about", "/contact", "/visit-shop", "/delivery-returns", "/faq"] as const;

export function absoluteSiteUrl(path: string, config = siteConfig): string | undefined {
  if (!config.origin || !path.startsWith("/") || path.startsWith("//") || path.includes("\\")) return undefined;
  return new URL(path, config.origin).href;
}
