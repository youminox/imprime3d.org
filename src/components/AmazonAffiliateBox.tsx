"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AmazonProductRecommendation,
  AmazonStoreRegion,
  AMAZON_TAG_ES,
  AMAZON_TAG_US,
  buildAmazonUrl,
  detectUserAmazonRegion,
} from "@/lib/amazon";
import {
  AmazonBundleResult,
  LiveAmazonProduct,
  LiveAmazonVariation,
  ensureAmazonEsTag,
  fetchAmazonBundleES,
  fetchAmazonSearchES,
  fetchAmazonVariationsES,
  formatAmazonEsTimestamp,
} from "@/lib/amazon-creators-client";

interface AmazonAffiliateBoxProps {
  variant: "inline" | "showcase" | "sidebar" | "verdict" | "vs";
  sectionTitle: string;
  sectionSubtitle: string;
  products:
    | [
        AmazonProductRecommendation,
        AmazonProductRecommendation,
        AmazonProductRecommendation,
      ]
    | AmazonProductRecommendation[];
}

function CategoryIcon({
  type,
  size = "md",
}: {
  type: AmazonProductRecommendation["categoryType"];
  size?: "sm" | "md" | "lg";
}) {
  const boxCls =
    size === "sm"
      ? "h-10 w-10 rounded-lg"
      : size === "lg"
        ? "h-16 w-16 rounded-2xl"
        : "h-12 w-12 rounded-xl";
  const svgCls =
    size === "sm" ? "h-5 w-5" : size === "lg" ? "h-8 w-8" : "h-6 w-6";

  if (type === "printer_fdm") {
    return (
      <div
        className={`flex ${boxCls} shrink-0 items-center justify-center bg-blue-500/15 text-blue-700 border border-blue-300/60`}
      >
        <svg
          className={svgCls}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M6 3h12v18H6zM9 7h6M12 7v5l-2 2h4l-2-2M8 18h8"
          />
        </svg>
      </div>
    );
  }
  if (type === "printer_resin") {
    return (
      <div
        className={`flex ${boxCls} shrink-0 items-center justify-center bg-cyan-500/15 text-cyan-700 border border-cyan-300/60`}
      >
        <svg
          className={svgCls}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 2L19 9l-7 13L5 9l7-7z"
          />
        </svg>
      </div>
    );
  }
  if (type === "filament") {
    return (
      <div
        className={`flex ${boxCls} shrink-0 items-center justify-center bg-amber-500/15 text-amber-700 border border-amber-300/60`}
      >
        <svg
          className={svgCls}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
        >
          <circle cx="12" cy="12" r="9" />
          <circle cx="12" cy="12" r="4" />
          <path
            strokeLinecap="round"
            d="M12 3v5M12 16v5M3 12h5M16 12h5"
          />
        </svg>
      </div>
    );
  }
  if (type === "nozzle") {
    return (
      <div
        className={`flex ${boxCls} shrink-0 items-center justify-center bg-orange-500/15 text-orange-700 border border-orange-300/60`}
      >
        <svg
          className={svgCls}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M8 3h8v6l-3 7v5h-2v-5L8 9V3z"
          />
        </svg>
      </div>
    );
  }
  if (type === "bed_adhesion") {
    return (
      <div
        className={`flex ${boxCls} shrink-0 items-center justify-center bg-emerald-500/15 text-emerald-700 border border-emerald-300/60`}
      >
        <svg
          className={svgCls}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
        >
          <rect x="3" y="14" width="18" height="5" rx="1.5" />
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M7 10c1-2 2-2 3 0s2 2 3 0 2-2 3 0"
          />
        </svg>
      </div>
    );
  }
  return (
    <div
      className={`flex ${boxCls} shrink-0 items-center justify-center bg-slate-900 text-cyan-400 border border-cyan-500/40 shadow-2xs`}
    >
      <svg
        className={svgCls}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
        />
        <circle cx="12" cy="12" r="3" />
      </svg>
    </div>
  );
}

function ProductPhoto({
  imageUrl,
  alt,
  categoryType,
  frameClass,
  iconSize = "md",
}: {
  imageUrl?: string | null;
  alt: string;
  categoryType: AmazonProductRecommendation["categoryType"];
  frameClass: string;
  iconSize?: "sm" | "md" | "lg";
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [imageUrl]);

  if (!imageUrl || failed) {
    return <CategoryIcon type={categoryType} size={iconSize} />;
  }

  return (
    <div
      className={`shrink-0 overflow-hidden rounded-xl bg-white border border-slate-200/90 p-1.5 flex items-center justify-center shadow-2xs ${frameClass}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={imageUrl}
        alt={alt}
        loading="lazy"
        onError={() => setFailed(true)}
        className="h-full w-full object-contain"
      />
    </div>
  );
}

interface ResolvedLiveData {
  item: LiveAmazonProduct | null;
  alternatives: LiveAmazonProduct[];
  variations: LiveAmazonVariation[];
  dimensions: string[];
}

function resolveProductLive(
  product: AmazonProductRecommendation,
  bundle: AmazonBundleResult | null,
  extraVariations: Record<string, { variations: LiveAmazonVariation[]; dimensions: string[] }>,
  extraAlts: Record<string, LiveAmazonProduct[]>
): ResolvedLiveData {
  if (!bundle || !bundle.live) {
    return { item: null, alternatives: [], variations: [], dimensions: [] };
  }

  const asinKey = product.asinES?.trim().toUpperCase();
  const searchHits = bundle.searches[product.queryES] || [];
  const itemFromAsin = asinKey ? bundle.items[asinKey] || null : null;
  const itemFromSearch =
    searchHits.find((h) => h.in_stock && !h.is_out_of_stock) ||
    searchHits[0] ||
    null;
  const item = itemFromAsin || itemFromSearch;

  const altPool = [
    ...searchHits,
    ...(extraAlts[product.id] || []),
  ];
  const seen = new Set<string>();
  const alternatives = altPool.filter((alt) => {
    if (!alt.asin || alt.asin === item?.asin) return false;
    if (!alt.in_stock || alt.is_out_of_stock) return false;
    if (seen.has(alt.asin)) return false;
    seen.add(alt.asin);
    return true;
  }).slice(0, 2);

  const extraVar = extraVariations[product.id];
  const variations =
    extraVar && extraVar.variations.length > 0
      ? extraVar.variations
      : asinKey && bundle.variations.length > 0
        ? bundle.variations
        : [];
  const dimensions =
    extraVar && extraVar.dimensions.length > 0
      ? extraVar.dimensions
      : bundle.dimensions || [];

  return { item, alternatives, variations, dimensions };
}

function LivePriceAndStock({
  region,
  live,
  priceDisplay,
  listPriceDisplay,
  savingsPercentage,
  inStock,
  isOutOfStock,
  compact = false,
}: {
  region: AmazonStoreRegion;
  live: boolean;
  priceDisplay?: string | null;
  listPriceDisplay?: string | null;
  savingsPercentage?: number | null;
  inStock?: boolean;
  isOutOfStock?: boolean;
  compact?: boolean;
}) {
  if (region !== "ES" || !live) return null;

  if (isOutOfStock) {
    return (
      <div className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-amber-100 border border-amber-300 px-2.5 py-1 text-[11px] font-extrabold text-amber-900">
        <span>⚠️</span>
        <span>Temporalmente sin stock</span>
      </div>
    );
  }

  if (!priceDisplay) return null;

  const showListPrice =
    Boolean(listPriceDisplay) && listPriceDisplay !== priceDisplay;
  const showDiscount =
    typeof savingsPercentage === "number" && savingsPercentage > 0;

  return (
    <div className={`flex flex-wrap items-center gap-x-2 gap-y-1 ${compact ? "mt-1.5" : "mt-2.5"}`}>
      <span
        className={`font-extrabold text-slate-950 ${
          compact ? "text-sm" : "text-lg"
        }`}
      >
        {priceDisplay}
      </span>
      {showListPrice && (
        <span className="text-xs text-slate-400 line-through">
          {listPriceDisplay}
        </span>
      )}
      {showDiscount && (
        <span className="rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-extrabold text-white">
          -{savingsPercentage}%
        </span>
      )}
      {inStock && (
        <span className="inline-flex items-center rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-extrabold text-emerald-700">
          ✓ En stock
        </span>
      )}
    </div>
  );
}

function OutOfStockAlternatives({
  alternatives,
  fallbackUrl,
}: {
  alternatives: LiveAmazonProduct[];
  fallbackUrl: string;
}) {
  if (alternatives.length === 0) return null;
  return (
    <div className="mt-2.5 rounded-xl border border-amber-300/80 bg-amber-50/90 p-2.5 text-left">
      <p className="text-[11px] font-extrabold text-amber-950 mb-1.5">
        Alternativas en stock en Amazon.es:
      </p>
      <div className="space-y-1.5">
        {alternatives.map((alt) => {
          const altUrl = ensureAmazonEsTag(alt.detail_page_url, fallbackUrl);
          return (
            <a
              key={alt.asin}
              href={altUrl}
              target="_blank"
              rel="nofollow sponsored noopener noreferrer"
              className="flex items-center justify-between gap-2 rounded-lg bg-white border border-amber-200 px-2 py-1.5 text-[11px] hover:border-amber-400 transition"
            >
              <span className="font-bold text-slate-800 line-clamp-1">
                {alt.title || alt.asin}
              </span>
              <span className="shrink-0 font-extrabold text-emerald-700">
                {alt.price_display ? `${alt.price_display} →` : "Ver →"}
              </span>
            </a>
          );
        })}
      </div>
    </div>
  );
}

function VariationSelector({
  variations,
  dimensions,
  selectedAsin,
  onSelect,
}: {
  variations: LiveAmazonVariation[];
  dimensions: string[];
  selectedAsin: string | null;
  onSelect: (v: LiveAmazonVariation) => void;
}) {
  if (variations.length <= 1) return null;
  const dimLabel =
    dimensions.length > 0 ? dimensions.join(" / ") : "Opciones / Variantes";

  return (
    <div className="mt-3 pt-2.5 border-t border-slate-200/80">
      <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 mb-1.5">
        {dimLabel}:
      </p>
      <div className="flex flex-wrap gap-1.5">
        {variations.slice(0, 6).map((v) => {
          const active = v.asin === selectedAsin;
          return (
            <button
              key={v.asin}
              type="button"
              onClick={() => onSelect(v)}
              className={`rounded-lg border px-2 py-1 text-[11px] font-bold transition cursor-pointer ${
                active
                  ? "border-amber-500 bg-amber-100 text-amber-950 shadow-2xs"
                  : "border-slate-200 bg-white text-slate-700 hover:border-amber-400"
              } ${v.is_out_of_stock ? "opacity-60" : ""}`}
              title={v.title || v.label}
            >
              <span>{v.label}</span>
              {v.price_display && !v.is_out_of_stock && (
                <span className="ml-1 text-[10px] text-slate-500">
                  ({v.price_display})
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function AmazonAffiliateBox({
  variant,
  sectionTitle,
  sectionSubtitle,
  products,
}: AmazonAffiliateBoxProps) {
  const [region, setRegion] = useState<AmazonStoreRegion>("ES");
  const [viewMode, setViewMode] = useState<"cards" | "table">("cards");
  const [bundle, setBundle] = useState<AmazonBundleResult | null>(null);
  const [extraVariations, setExtraVariations] = useState<
    Record<string, { variations: LiveAmazonVariation[]; dimensions: string[] }>
  >({});
  const [extraAlts, setExtraAlts] = useState<Record<string, LiveAmazonProduct[]>>({});
  const [selectedVariations, setSelectedVariations] = useState<
    Record<string, LiveAmazonVariation>
  >({});

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
  }, []);

  const productList = useMemo(() => products.filter(Boolean), [products]);
  const productsKey = useMemo(
    () =>
      productList
        .map((p) => `${p.id}:${p.asinES || ""}:${p.queryES}`)
        .join("|"),
    [productList]
  );

  useEffect(() => {
    if (region !== "ES" || productList.length === 0) return;

    let cancelled = false;

    const asins = productList
      .map((p) => p.asinES)
      .filter((a): a is string => Boolean(a));
    const searchQueries = productList
      .map((p) => p.queryES)
      .filter(Boolean)
      .slice(0, 6);
    const initialVarProduct = productList.find(
      (p) =>
        Boolean(p.asinES) &&
        (p.categoryType === "filament" ||
          p.categoryType === "printer_fdm" ||
          p.categoryType === "printer_resin")
    );

    fetchAmazonBundleES({
      asins,
      search_queries: searchQueries,
      variation_asin: initialVarProduct?.asinES,
      partner_tag: AMAZON_TAG_ES,
    }).then((res) => {
      if (cancelled) return;
      setBundle(res);

      if (!res.live) return;

      // Load GetVariations for filament/printer products discovered via SearchItems
      const varTargets = productList
        .filter(
          (p) =>
            p.categoryType === "filament" ||
            p.categoryType === "printer_fdm" ||
            p.categoryType === "printer_resin"
        )
        .slice(0, 2);

      for (const target of varTargets) {
        const asinKey = target.asinES?.trim().toUpperCase();
        const hit =
          (asinKey ? res.items[asinKey] : null) ||
          (res.searches[target.queryES] || [])[0] ||
          null;
        if (!hit?.asin) continue;
        if (asinKey && asinKey === initialVarProduct?.asinES?.toUpperCase() && res.variations.length > 0) {
          continue;
        }
        fetchAmazonVariationsES(hit.asin, AMAZON_TAG_ES).then((vRes) => {
          if (cancelled || !vRes.live || vRes.variations.length <= 1) return;
          setExtraVariations((prev) => ({
            ...prev,
            [target.id]: {
              variations: vRes.variations,
              dimensions: vRes.dimensions,
            },
          }));
        });
      }

      // If any ASIN item is out of stock and didn't have search hits, fetch SearchItems alternatives
      for (const p of productList) {
        const asinKey = p.asinES?.trim().toUpperCase();
        const item = asinKey ? res.items[asinKey] : (res.searches[p.queryES] || [])[0];
        if (item?.is_out_of_stock && (res.searches[p.queryES] || []).filter((x) => x.in_stock).length === 0) {
          fetchAmazonSearchES(p.queryES, 3, AMAZON_TAG_ES).then((sRes) => {
            if (cancelled || !sRes.live) return;
            setExtraAlts((prev) => ({
              ...prev,
              [p.id]: sRes.results.filter((x) => x.in_stock && !x.is_out_of_stock),
            }));
          });
        }
      }
    });

    return () => {
      cancelled = true;
    };
  }, [region, productsKey, productList]);

  const primaryProduct = productList[0];
  if (!primaryProduct) return null;

  const storeName = region === "ES" ? "Amazon.es" : "Amazon.com";
  const activeTag = region === "ES" ? AMAZON_TAG_ES : AMAZON_TAG_US;
  const isLiveES = region === "ES" && Boolean(bundle?.live);

  const getProductView = (product: AmazonProductRecommendation) => {
    const resolved = resolveProductLive(product, bundle, extraVariations, extraAlts);
    const chosenVar = selectedVariations[product.id] || null;
    const baseFallbackUrl = buildAmazonUrl(product, region);

    if (region !== "ES" || !isLiveES) {
      return {
        url: baseFallbackUrl,
        imageUrl: null as string | null,
        priceDisplay: null as string | null,
        listPriceDisplay: null as string | null,
        savingsPercentage: null as number | null,
        inStock: false,
        isOutOfStock: false,
        fetchedAt: null as string | null,
        variations: [] as LiveAmazonVariation[],
        dimensions: [] as string[],
        selectedAsin: null as string | null,
        alternatives: [] as LiveAmazonProduct[],
      };
    }

    const activeImage =
      chosenVar?.image_url ||
      resolved.item?.image_large_url ||
      resolved.item?.image_medium_url ||
      null;
    const activeUrl = ensureAmazonEsTag(
      chosenVar?.detail_page_url || resolved.item?.detail_page_url,
      baseFallbackUrl
    );
    const priceDisplay =
      chosenVar?.price_display ?? resolved.item?.price_display ?? null;
    const listPriceDisplay =
      chosenVar?.list_price_display ?? resolved.item?.list_price_display ?? null;
    const savingsPercentage =
      chosenVar?.savings_percentage ?? resolved.item?.savings_percentage ?? null;
    const isOutOfStock =
      chosenVar !== null
        ? chosenVar.is_out_of_stock
        : Boolean(resolved.item?.is_out_of_stock);
    const inStock =
      chosenVar !== null
        ? chosenVar.in_stock
        : Boolean(resolved.item?.in_stock);

    return {
      url: activeUrl,
      imageUrl: activeImage,
      priceDisplay,
      listPriceDisplay,
      savingsPercentage,
      inStock,
      isOutOfStock,
      fetchedAt: resolved.item?.fetched_at || null,
      variations: resolved.variations,
      dimensions: resolved.dimensions,
      selectedAsin: chosenVar?.asin || resolved.item?.asin || null,
      alternatives: resolved.alternatives,
    };
  };

  // Compute most recent fetched_at timestamp across visible items for legal footer
  const latestFetchedIso = useMemo(() => {
    if (!isLiveES || !bundle) return null;
    const timestamps: string[] = [];
    for (const p of productList) {
      const r = resolveProductLive(p, bundle, extraVariations, extraAlts);
      if (r.item?.fetched_at) timestamps.push(r.item.fetched_at);
    }
    if (timestamps.length === 0) return null;
    timestamps.sort();
    return timestamps[timestamps.length - 1];
  }, [isLiveES, bundle, productList, extraVariations, extraAlts]);

  const formattedTimestamp = formatAmazonEsTimestamp(latestFetchedIso);

  // 1. INLINE VARIANT (Appears mid-article for high mobile CTR)
  if (variant === "inline") {
    const pv = getProductView(primaryProduct);

    return (
      <aside
        aria-label="Recomendación destacada en Amazon"
        className="my-9 rounded-2xl border-2 border-amber-400/80 bg-gradient-to-br from-[#fffdf9] via-[#fdf8ee] to-[#f1f6fd] p-5 sm:p-6 shadow-md"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/20 px-3 py-1 text-xs font-extrabold text-amber-950 border border-amber-400/50">
            {primaryProduct.badge}
          </span>
          <div className="inline-flex items-center gap-1 rounded-full bg-white/90 border border-slate-200 px-2.5 py-0.5 text-[11px] font-bold text-slate-600">
            <span>Tienda:</span>
            <button
              type="button"
              onClick={() => setRegion("ES")}
              className={`px-1.5 py-0.5 rounded-full transition cursor-pointer ${
                region === "ES"
                  ? "bg-amber-500 text-slate-950 font-extrabold"
                  : "hover:text-slate-900"
              }`}
              title={`Ver en Amazon España (${AMAZON_TAG_ES})`}
            >
              🇪🇸 ES
            </button>
            <span>/</span>
            <button
              type="button"
              onClick={() => setRegion("US")}
              className={`px-1.5 py-0.5 rounded-full transition cursor-pointer ${
                region === "US"
                  ? "bg-amber-500 text-slate-950 font-extrabold"
                  : "hover:text-slate-900"
              }`}
              title={`Ver en Amazon USA / Global (${AMAZON_TAG_US})`}
            >
              🇺🇸 US
            </button>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5 min-w-0">
            <ProductPhoto
              imageUrl={pv.imageUrl}
              alt={primaryProduct.title}
              categoryType={primaryProduct.categoryType}
              frameClass="h-20 w-20"
              iconSize="md"
            />
            <div className="min-w-0">
              <h3 className="text-base sm:text-lg font-extrabold text-slate-900 leading-snug">
                {primaryProduct.title}
              </h3>
              <p className="mt-1 text-xs sm:text-sm text-slate-600 leading-relaxed">
                {primaryProduct.subtitle}
              </p>
              <LivePriceAndStock
                region={region}
                live={isLiveES}
                priceDisplay={pv.priceDisplay}
                listPriceDisplay={pv.listPriceDisplay}
                savingsPercentage={pv.savingsPercentage}
                inStock={pv.inStock}
                isOutOfStock={pv.isOutOfStock}
              />
            </div>
          </div>

          <div className="sm:shrink-0">
            <a
              href={pv.url}
              target="_blank"
              rel="nofollow sponsored noopener noreferrer"
              className="flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 px-5 py-3.5 text-sm font-extrabold text-slate-950 shadow-sm transition hover:from-amber-400 hover:to-amber-500 hover:shadow-md"
            >
              <span>{primaryProduct.ctaLabel}</span>
              <svg
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2.5}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25"
                />
              </svg>
            </a>
          </div>
        </div>

        {pv.variations.length > 1 && (
          <VariationSelector
            variations={pv.variations}
            dimensions={pv.dimensions}
            selectedAsin={pv.selectedAsin}
            onSelect={(v) =>
              setSelectedVariations((prev) => ({
                ...prev,
                [primaryProduct.id]: v,
              }))
            }
          />
        )}

        {pv.isOutOfStock && (
          <OutOfStockAlternatives
            alternatives={pv.alternatives}
            fallbackUrl={buildAmazonUrl(primaryProduct, "ES")}
          />
        )}

        {isLiveES && pv.priceDisplay && formattedTimestamp && (
          <p className="mt-3 text-[10px] text-slate-500">
            Precio y disponibilidad en Amazon.es actualizados el{" "}
            {formattedTimestamp}. Los precios pueden variar en Amazon.
          </p>
        )}
      </aside>
    );
  }

  // 2. SIDEBAR VARIANT (Sticky right column on desktop)
  if (variant === "sidebar") {
    return (
      <div className="rounded-2xl border-2 border-amber-400/70 bg-gradient-to-b from-[#fffdf8] to-[#f4f7fb] p-5 shadow-xs">
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-900">
            🛒 Recomendado 3D en {storeName}
          </span>
          <div className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-600 bg-white/80 px-2 py-0.5 rounded-full border border-slate-200">
            <button
              type="button"
              onClick={() => setRegion("ES")}
              className={`cursor-pointer ${
                region === "ES" ? "text-amber-700 font-extrabold underline" : ""
              }`}
            >
              🇪🇸 ES
            </button>
            <span>·</span>
            <button
              type="button"
              onClick={() => setRegion("US")}
              className={`cursor-pointer ${
                region === "US" ? "text-amber-700 font-extrabold underline" : ""
              }`}
            >
              🇺🇸 US
            </button>
          </div>
        </div>

        <div className="space-y-3">
          {productList.slice(0, 2).map((product) => {
            const pv = getProductView(product);
            return (
              <div
                key={product.id}
                className="rounded-xl bg-white p-3.5 border border-slate-200/80 shadow-2xs"
              >
                <span className="inline-block rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-extrabold text-amber-900">
                  {product.badge}
                </span>
                <div className="mt-2 flex items-start gap-2.5">
                  <ProductPhoto
                    imageUrl={pv.imageUrl}
                    alt={product.title}
                    categoryType={product.categoryType}
                    frameClass="h-14 w-14"
                    iconSize="sm"
                  />
                  <div className="min-w-0">
                    <h4 className="text-xs sm:text-sm font-extrabold text-slate-900 leading-snug line-clamp-2">
                      {product.title}
                    </h4>
                    <LivePriceAndStock
                      region={region}
                      live={isLiveES}
                      priceDisplay={pv.priceDisplay}
                      listPriceDisplay={pv.listPriceDisplay}
                      savingsPercentage={pv.savingsPercentage}
                      inStock={pv.inStock}
                      isOutOfStock={pv.isOutOfStock}
                      compact
                    />
                  </div>
                </div>
                <p className="mt-1.5 text-xs text-slate-600 leading-relaxed line-clamp-2">
                  {product.subtitle}
                </p>
                {pv.isOutOfStock && (
                  <OutOfStockAlternatives
                    alternatives={pv.alternatives}
                    fallbackUrl={buildAmazonUrl(product, "ES")}
                  />
                )}
                <a
                  href={pv.url}
                  target="_blank"
                  rel="nofollow sponsored noopener noreferrer"
                  className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-lg bg-amber-500 px-3 py-2 text-xs font-extrabold text-slate-950 transition hover:bg-amber-400"
                >
                  <span>Ver en {storeName}</span>
                  <span>→</span>
                </a>
              </div>
            );
          })}
        </div>
        <p className="mt-3 text-[10px] text-slate-500 leading-tight text-center">
          Enlaces de afiliado oficial de Amazon ({activeTag}).
          {isLiveES && formattedTimestamp
            ? ` Precios Amazon.es al ${formattedTimestamp}.`
            : ""}
        </p>
      </div>
    );
  }

  // 3. SHOWCASE / VERDICT / VS VARIANT (Full comparison grid + Tarjetas / Tabla Comparativa toggle)
  return (
    <section
      aria-label="Selección de impresoras 3D y consumibles recomendados en Amazon"
      className="my-12 rounded-3xl border-2 border-amber-400/80 bg-gradient-to-br from-[#071324] via-[#0c1d36] to-[#091526] p-6 sm:p-8 text-white shadow-xl"
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-white/10 pb-5">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/20 px-3 py-1 text-xs font-extrabold text-amber-300">
            🛒 Selección Oficial Imprime3D.org · Disponible en {storeName}
          </span>
          <h2 className="mt-2.5 text-xl sm:text-2xl font-extrabold text-white">
            {sectionTitle}
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-slate-300">
            {sectionSubtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0 self-start lg:self-center">
          {/* Tarjetas / Tabla Comparativa toggle */}
          <div className="rounded-xl bg-white/10 p-1 border border-white/15 text-xs">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setViewMode("cards")}
                className={`rounded-lg px-2.5 py-1.5 font-bold transition cursor-pointer ${
                  viewMode === "cards"
                    ? "bg-sky-400 text-slate-950 shadow-2xs"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                Tarjetas
              </button>
              <button
                type="button"
                onClick={() => setViewMode("table")}
                className={`rounded-lg px-2.5 py-1.5 font-bold transition cursor-pointer ${
                  viewMode === "table"
                    ? "bg-sky-400 text-slate-950 shadow-2xs"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                Tabla Comparativa
              </button>
            </div>
          </div>

          {/* Store Switcher (Auto-detected + Manual Override) */}
          <div className="rounded-xl bg-white/10 p-1 border border-white/15 text-xs">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setRegion("ES")}
                className={`rounded-lg px-2.5 py-1.5 font-bold transition cursor-pointer ${
                  region === "ES"
                    ? "bg-amber-400 text-slate-950 shadow-2xs"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                🇪🇸 Amazon.es
              </button>
              <button
                type="button"
                onClick={() => setRegion("US")}
                className={`rounded-lg px-2.5 py-1.5 font-bold transition cursor-pointer ${
                  region === "US"
                    ? "bg-amber-400 text-slate-950 shadow-2xs"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                🇺🇸 Amazon.com
              </button>
            </div>
          </div>
        </div>
      </div>

      {viewMode === "table" ? (
        <div className="mt-6 overflow-x-auto rounded-2xl bg-white text-slate-900 shadow-lg">
          <table className="w-full min-w-[640px] text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-extrabold uppercase tracking-wider text-slate-600">
                <th className="py-3.5 px-4">Producto</th>
                <th className="py-3.5 px-4">Puntos Clave</th>
                <th className="py-3.5 px-4">
                  {region === "ES" ? "Precio / Stock (ES)" : "Tienda"}
                </th>
                <th className="py-3.5 px-4 text-right">Enlace</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {productList.map((product, index) => {
                const pv = getProductView(product);
                const isFeatured = index === 0;
                return (
                  <tr
                    key={product.id}
                    className={isFeatured ? "bg-amber-50/50" : "bg-white"}
                  >
                    <td className="py-4 px-4 align-top">
                      <div className="flex items-start gap-3">
                        <ProductPhoto
                          imageUrl={pv.imageUrl}
                          alt={product.title}
                          categoryType={product.categoryType}
                          frameClass="h-16 w-16"
                          iconSize="sm"
                        />
                        <div className="min-w-0">
                          <span
                            className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                              isFeatured
                                ? "bg-amber-500 text-slate-950"
                                : "bg-amber-100 text-amber-900"
                            }`}
                          >
                            {product.badge}
                          </span>
                          <p className="mt-1 font-extrabold text-slate-900 leading-snug">
                            {product.title}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-4 align-top">
                      <ul className="space-y-1 text-xs text-slate-700">
                        {product.features.slice(0, 2).map((feat) => (
                          <li key={feat} className="flex items-start gap-1.5">
                            <span className="text-amber-600 font-extrabold">✓</span>
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </td>
                    <td className="py-4 px-4 align-top whitespace-nowrap">
                      {region === "ES" && isLiveES && (pv.priceDisplay || pv.isOutOfStock) ? (
                        <LivePriceAndStock
                          region={region}
                          live={isLiveES}
                          priceDisplay={pv.priceDisplay}
                          listPriceDisplay={pv.listPriceDisplay}
                          savingsPercentage={pv.savingsPercentage}
                          inStock={pv.inStock}
                          isOutOfStock={pv.isOutOfStock}
                          compact
                        />
                      ) : (
                        <span className="text-xs font-bold text-slate-600">
                          Consultar en {storeName}
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-4 align-top text-right whitespace-nowrap">
                      <a
                        href={pv.url}
                        target="_blank"
                        rel="nofollow sponsored noopener noreferrer"
                        className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-extrabold transition ${
                          isFeatured
                            ? "bg-amber-500 text-slate-950 hover:bg-amber-400"
                            : "bg-slate-900 text-white hover:bg-slate-800"
                        }`}
                      >
                        <span>{product.ctaLabel}</span>
                        <span>→</span>
                      </a>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div
          className={`mt-6 grid gap-5 ${
            productList.length === 2 ? "md:grid-cols-2" : "md:grid-cols-3"
          }`}
        >
          {productList.map((product, index) => {
            const pv = getProductView(product);
            const isFeatured = index === 0;

            return (
              <div
                key={product.id}
                className={`flex flex-col justify-between rounded-2xl p-5 transition ${
                  isFeatured
                    ? "bg-gradient-to-b from-amber-50 to-white text-slate-900 border-2 border-amber-400 shadow-lg"
                    : "bg-white/95 text-slate-900 border border-slate-200"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
                        isFeatured
                          ? "bg-amber-500 text-slate-950"
                          : "bg-amber-100 text-amber-900"
                      }`}
                    >
                      {product.badge}
                    </span>
                  </div>

                  {pv.imageUrl ? (
                    <div className="mt-3 flex h-44 w-full items-center justify-center rounded-2xl bg-white border border-slate-200/90 p-3 shadow-2xs">
                      <ProductPhoto
                        imageUrl={pv.imageUrl}
                        alt={product.title}
                        categoryType={product.categoryType}
                        frameClass="h-full w-full border-0 shadow-none p-0"
                        iconSize="lg"
                      />
                    </div>
                  ) : null}

                  <div className="mt-3 flex items-start gap-3">
                    {!pv.imageUrl && (
                      <CategoryIcon type={product.categoryType} />
                    )}
                    <h3 className="text-base font-extrabold text-slate-900 leading-snug">
                      {product.title}
                    </h3>
                  </div>

                  <LivePriceAndStock
                    region={region}
                    live={isLiveES}
                    priceDisplay={pv.priceDisplay}
                    listPriceDisplay={pv.listPriceDisplay}
                    savingsPercentage={pv.savingsPercentage}
                    inStock={pv.inStock}
                    isOutOfStock={pv.isOutOfStock}
                  />

                  <p className="mt-2.5 text-xs text-slate-600 leading-relaxed">
                    {product.subtitle}
                  </p>

                  {pv.variations.length > 1 && (
                    <VariationSelector
                      variations={pv.variations}
                      dimensions={pv.dimensions}
                      selectedAsin={pv.selectedAsin}
                      onSelect={(v) =>
                        setSelectedVariations((prev) => ({
                          ...prev,
                          [product.id]: v,
                        }))
                      }
                    />
                  )}

                  {pv.isOutOfStock && (
                    <OutOfStockAlternatives
                      alternatives={pv.alternatives}
                      fallbackUrl={buildAmazonUrl(product, "ES")}
                    />
                  )}

                  <ul className="mt-3.5 space-y-1.5 border-t border-slate-200/80 pt-3 text-xs text-slate-700">
                    {product.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-1.5">
                        <span className="text-amber-600 font-extrabold">✓</span>
                        <span className="leading-snug">{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-200/80">
                  <a
                    href={pv.url}
                    target="_blank"
                    rel="nofollow sponsored noopener noreferrer"
                    className={`flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-xs sm:text-sm font-extrabold transition shadow-xs ${
                      isFeatured
                        ? "bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 hover:from-amber-400 hover:to-amber-500"
                        : "bg-slate-900 text-white hover:bg-slate-800"
                    }`}
                  >
                    <span>{product.ctaLabel}</span>
                    <span>→</span>
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <p className="mt-5 text-center text-[11px] text-slate-400 leading-relaxed">
        * En calidad de Afiliado de Amazon, Imprime3D.org obtiene ingresos por
        las compras adscritas que cumplen los requisitos aplicables sin coste
        adicional para ti. Tienda activa: {storeName} ({activeTag}).
        {isLiveES && formattedTimestamp
          ? ` Precios y disponibilidad en Amazon.es actualizados el ${formattedTimestamp}; sujetos a cambios en Amazon.`
          : ""}
      </p>
    </section>
  );
}
