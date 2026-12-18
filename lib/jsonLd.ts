import type { Crumb } from "../components/Breadcrumb";
import { CURRENCIES } from "./currencies";
import { getCaseName } from "./caseName";
import type { CaseRecord } from "./getCasesFromCSV";
import { formatOrderNumber, getPreferredRegion } from "./productRegions";
import { getReleaseDateIso } from "./releaseDates";
import { SITE_URL } from "./siteUrl";

// Structured-data builders for the JSON-LD script tags (see
// components/JsonLd.tsx). Kept as plain object literals — no schema library —
// because the site only ever emits two shapes.

/** schema.org BreadcrumbList mirroring the visible breadcrumb trail. */
export function breadcrumbJsonLd(trail: Crumb[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.title,
      item: `${SITE_URL}${crumb.href}`,
    })),
  };
}

/** Catalogue entry with historical launch prices. */
export function productJsonLd(
  data: CaseRecord,
  imageUrls: string[],
  orderNumbers: string[],
) {
  const url = `${SITE_URL}/case/${data.SKU}`;
  const orderNumber = formatOrderNumber(
    data.SKU,
    getPreferredRegion(data.regions),
  );
  const releaseDate = getReleaseDateIso(data.SKU);
  const name = getCaseName(data);
  const prices = CURRENCIES.filter((code) => data.prices[code]).map((code) => ({
    "@type": "PropertyValue",
    name: `Launch MSRP (${code})`,
    value: `${data.prices[code]} ${code}`,
  }));

  return {
    "@context": "https://schema.org",
    "@type": "ItemPage",
    name,
    url,
    isPartOf: { "@type": "WebSite", name: "Everycase", url: SITE_URL },
    mainEntity: {
      "@type": "Product",
      name,
      description: `${name} (Apple ${orderNumber})${releaseDate ? `, released ${releaseDate}` : ""}.`,
      sku: orderNumber,
      mpn: orderNumber,
      ...(orderNumbers.length > 1 && { identifier: orderNumbers }),
      url,
      brand: { "@type": "Brand", name: "Apple" },
      ...(data.colour && { color: data.colour }),
      ...(releaseDate && { releaseDate }),
      ...(imageUrls.length > 0 && { image: imageUrls }),
      ...(prices.length > 0 && { additionalProperty: prices }),
    },
  };
}
