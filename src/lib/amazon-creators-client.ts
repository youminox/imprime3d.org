import { AMAZON_TAG_ES } from "@/lib/amazon";

export const AMAZON_PRODUCTS_ENDPOINT =
  "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/amazon-products";

export interface LiveAmazonProduct {
  asin: string;
  country: string;
  partner_tag: string;
  marketplace: string;
  title: string | null;
  detail_page_url: string | null;
  image_large_url: string | null;
  image_medium_url: string | null;
  price_amount: number | null;
  price_currency: string | null;
  price_display: string | null;
  savings_amount: number | null;
  savings_percentage: number | null;
  list_price_display: string | null;
  availability_type: string | null;
  availability_message: string | null;
  is_buy_box_winner: boolean | null;
  merchant_name: string | null;
  in_stock: boolean;
  is_out_of_stock: boolean;
  fetched_at: string;
  expires_at?: string;
}

export interface LiveAmazonVariation {
  asin: string;
  title: string | null;
  label: string;
  attributes: Record<string, string>;
  detail_page_url: string;
  image_url: string | null;
  price_amount: number | null;
  price_display: string | null;
  savings_percentage: number | null;
  list_price_display: string | null;
  in_stock: boolean;
  is_out_of_stock: boolean;
}

export interface AmazonBundleRequest {
  asins?: string[];
  search_queries?: string[];
  variation_asin?: string;
  partner_tag?: string;
}

export interface AmazonBundleResult {
  live: boolean;
  items: Record<string, LiveAmazonProduct>;
  searches: Record<string, LiveAmazonProduct[]>;
  dimensions: string[];
  variations: LiveAmazonVariation[];
  reason?: string;
}

export interface AmazonVariationsResult {
  live: boolean;
  asin: string;
  dimensions: string[];
  variations: LiveAmazonVariation[];
  reason?: string;
}

export interface AmazonSearchResult {
  live: boolean;
  results: LiveAmazonProduct[];
  reason?: string;
}

const CACHE_TTL_MS = 10 * 60 * 1000;
const ASIN_RE = /^[A-Z0-9]{10}$/;

interface CacheEntry<T> {
  expiresAt: number;
  data: T;
}

const bundleCache = new Map<string, CacheEntry<AmazonBundleResult>>();
const bundleInFlight = new Map<string, Promise<AmazonBundleResult>>();

const variationsCache = new Map<string, CacheEntry<AmazonVariationsResult>>();
const variationsInFlight = new Map<string, Promise<AmazonVariationsResult>>();

const searchCache = new Map<string, CacheEntry<AmazonSearchResult>>();
const searchInFlight = new Map<string, Promise<AmazonSearchResult>>();

const EMPTY_BUNDLE: AmazonBundleResult = {
  live: false,
  items: {},
  searches: {},
  dimensions: [],
  variations: [],
};

function sanitizeAsins(asins?: string[]): string[] {
  if (!Array.isArray(asins)) return [];
  return Array.from(
    new Set(
      asins
        .map((a) => String(a || "").trim().toUpperCase())
        .filter((a) => ASIN_RE.test(a))
    )
  )
    .sort()
    .slice(0, 10);
}

function sanitizeQueries(queries?: string[]): string[] {
  if (!Array.isArray(queries)) return [];
  return Array.from(
    new Set(
      queries
        .map((q) => String(q || "").trim())
        .filter(Boolean)
    )
  ).slice(0, 6);
}

/**
 * Fetches GetItems + up to 6 SearchItems + GetVariations in a single deduplicated
 * bundle request against the Amazon Creators API ES backend with in-memory caching.
 */
export async function fetchAmazonBundleES(
  req: AmazonBundleRequest
): Promise<AmazonBundleResult> {
  const asins = sanitizeAsins(req.asins);
  const searchQueries = sanitizeQueries(req.search_queries);
  const variationAsin =
    req.variation_asin && ASIN_RE.test(req.variation_asin.trim().toUpperCase())
      ? req.variation_asin.trim().toUpperCase()
      : "";
  const partnerTag = req.partner_tag || AMAZON_TAG_ES;

  if (asins.length === 0 && searchQueries.length === 0 && !variationAsin) {
    return EMPTY_BUNDLE;
  }

  const cacheKey = JSON.stringify({
    c: "ES",
    t: partnerTag,
    a: asins,
    q: [...searchQueries].sort(),
    v: variationAsin,
  });

  const now = Date.now();
  const cached = bundleCache.get(cacheKey);
  if (cached && cached.expiresAt > now) {
    return cached.data;
  }

  const pending = bundleInFlight.get(cacheKey);
  if (pending) {
    return pending;
  }

  const promise = (async (): Promise<AmazonBundleResult> => {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 6500);
      const res = await fetch(AMAZON_PRODUCTS_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "bundle",
          country: "ES",
          partner_tag: partnerTag,
          asins,
          search_queries: searchQueries,
          variation_asin: variationAsin || undefined,
        }),
        signal: controller.signal,
      });
      clearTimeout(timeoutId);

      if (!res.ok) {
        return EMPTY_BUNDLE;
      }

      const data = await res.json();
      const result: AmazonBundleResult = {
        live: Boolean(data?.live),
        items:
          data?.items && typeof data.items === "object" ? data.items : {},
        searches:
          data?.searches && typeof data.searches === "object"
            ? data.searches
            : {},
        dimensions: Array.isArray(data?.dimensions) ? data.dimensions : [],
        variations: Array.isArray(data?.variations) ? data.variations : [],
        reason: typeof data?.reason === "string" ? data.reason : undefined,
      };

      bundleCache.set(cacheKey, {
        expiresAt: Date.now() + CACHE_TTL_MS,
        data: result,
      });

      if (variationAsin && result.variations.length > 0) {
        variationsCache.set(`ES:${partnerTag}:${variationAsin}`, {
          expiresAt: Date.now() + CACHE_TTL_MS,
          data: {
            live: true,
            asin: variationAsin,
            dimensions: result.dimensions,
            variations: result.variations,
          },
        });
      }

      return result;
    } catch {
      return EMPTY_BUNDLE;
    } finally {
      bundleInFlight.delete(cacheKey);
    }
  })();

  bundleInFlight.set(cacheKey, promise);
  return promise;
}

/**
 * Fetches GetVariations for a specific Amazon.es ASIN (filaments by color/weight,
 * 3D printer combos) with in-memory cache and request deduplication.
 */
export async function fetchAmazonVariationsES(
  asin: string,
  partnerTag: string = AMAZON_TAG_ES
): Promise<AmazonVariationsResult> {
  const cleanAsin = String(asin || "").trim().toUpperCase();
  const empty: AmazonVariationsResult = {
    live: false,
    asin: cleanAsin,
    dimensions: [],
    variations: [],
  };
  if (!ASIN_RE.test(cleanAsin)) return empty;

  const cacheKey = `ES:${partnerTag}:${cleanAsin}`;
  const now = Date.now();
  const cached = variationsCache.get(cacheKey);
  if (cached && cached.expiresAt > now) {
    return cached.data;
  }

  const pending = variationsInFlight.get(cacheKey);
  if (pending) return pending;

  const promise = (async (): Promise<AmazonVariationsResult> => {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);
      const res = await fetch(AMAZON_PRODUCTS_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "variations",
          country: "ES",
          partner_tag: partnerTag,
          asin: cleanAsin,
        }),
        signal: controller.signal,
      });
      clearTimeout(timeoutId);

      if (!res.ok) return empty;
      const data = await res.json();
      const result: AmazonVariationsResult = {
        live: Boolean(data?.live),
        asin: cleanAsin,
        dimensions: Array.isArray(data?.dimensions) ? data.dimensions : [],
        variations: Array.isArray(data?.variations) ? data.variations : [],
        reason: typeof data?.reason === "string" ? data.reason : undefined,
      };
      variationsCache.set(cacheKey, {
        expiresAt: Date.now() + CACHE_TTL_MS,
        data: result,
      });
      return result;
    } catch {
      return empty;
    } finally {
      variationsInFlight.delete(cacheKey);
    }
  })();

  variationsInFlight.set(cacheKey, promise);
  return promise;
}

/**
 * Fetches SearchItems alternatives on Amazon.es (used when an item is out of stock).
 */
export async function fetchAmazonSearchES(
  keywords: string,
  limit = 3,
  partnerTag: string = AMAZON_TAG_ES
): Promise<AmazonSearchResult> {
  const cleanQ = String(keywords || "").trim().slice(0, 140);
  const empty: AmazonSearchResult = { live: false, results: [] };
  if (!cleanQ) return empty;

  const cacheKey = `ES:${partnerTag}:${limit}:${cleanQ.toLowerCase()}`;
  const now = Date.now();
  const cached = searchCache.get(cacheKey);
  if (cached && cached.expiresAt > now) {
    return cached.data;
  }

  const pending = searchInFlight.get(cacheKey);
  if (pending) return pending;

  const promise = (async (): Promise<AmazonSearchResult> => {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);
      const res = await fetch(AMAZON_PRODUCTS_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "search",
          country: "ES",
          partner_tag: partnerTag,
          keywords: cleanQ,
          limit: Math.min(Math.max(limit, 1), 6),
        }),
        signal: controller.signal,
      });
      clearTimeout(timeoutId);

      if (!res.ok) return empty;
      const data = await res.json();
      const result: AmazonSearchResult = {
        live: Boolean(data?.live),
        results: Array.isArray(data?.results) ? data.results : [],
        reason: typeof data?.reason === "string" ? data.reason : undefined,
      };
      searchCache.set(cacheKey, {
        expiresAt: Date.now() + CACHE_TTL_MS,
        data: result,
      });
      return result;
    } catch {
      return empty;
    } finally {
      searchInFlight.delete(cacheKey);
    }
  })();

  searchInFlight.set(cacheKey, promise);
  return promise;
}

/**
 * Ensures an Amazon.es URL always carries the site's official partner tag.
 */
export function ensureAmazonEsTag(
  rawUrl: string | null | undefined,
  fallbackUrl: string,
  tag: string = AMAZON_TAG_ES
): string {
  if (!rawUrl) return fallbackUrl;
  try {
    const parsed = new URL(rawUrl);
    if (!parsed.searchParams.get("tag")) {
      parsed.searchParams.set("tag", tag);
    }
    return parsed.toString();
  } catch {
    return fallbackUrl;
  }
}

/**
 * Formats an ISO timestamp for the Amazon Associates ES legal price disclosure.
 */
export function formatAmazonEsTimestamp(iso?: string | null): string | null {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  try {
    return new Intl.DateTimeFormat("es-ES", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Europe/Madrid",
    }).format(date);
  } catch {
    return date.toISOString().slice(0, 16).replace("T", " ");
  }
}
