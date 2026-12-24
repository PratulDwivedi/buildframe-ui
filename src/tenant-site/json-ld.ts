// Structured data (schema.org) a tenant's public site writes for search engines. Pure, so server and tests share it.

/** The text of a script tag: "<" is escaped, so nothing typed can close the tag. */
export const jsonLdText = (data: unknown) => JSON.stringify(data).replace(/</g, '\\u003c');

/** BreadcrumbList: the trail the visitor sees, each crumb with its full address. `base` is the site's own "https://host". */
export function breadcrumbJsonLd(trail: { name: string; path: string }[], base: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: base + c.path })),
  };
}

/** FAQPage, for the page that shows these questions. Each answer is the plain text the visitor reads, never markup. */
export function faqPageJsonLd(items: { question: string; answer: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((f) => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: f.answer } })),
  };
}

/** Structured data needs full addresses: a path gets the site's own "https://host"; anything else is kept. */
export const absoluteUrl = (base: string, url: string | null | undefined): string | undefined => (url ? (url.startsWith('/') ? base + url : url) : undefined);

/** Who the site belongs to. Pass `telephone` only while the business shows that number to visitors. */
export type BusinessFacts = { name: string; description?: string | null; logoUrl?: string | null; imageUrl?: string | null; telephone?: string | null; areaServed?: string | null };

/** The home page: the business and its website. `type` is the schema.org kind of business ("TravelAgency", "Restaurant"). */
export function businessJsonLd(type: string, b: BusinessFacts, base: string) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': type,
        '@id': `${base}/#business`,
        name: b.name,
        url: base,
        description: b.description || undefined,
        logo: absoluteUrl(base, b.logoUrl),
        image: absoluteUrl(base, b.imageUrl || b.logoUrl),
        telephone: b.telephone || undefined,
        areaServed: b.areaServed || undefined,
      },
      { '@type': 'WebSite', '@id': `${base}/#website`, name: b.name, url: base, publisher: { '@id': `${base}/#business` } },
    ],
  };
}

/** One price. `unit` is a UN/CEFACT code for a price per something ("KMT" is a kilometre). */
export type OfferFacts = { name?: string; price: number | null | undefined; currency: string; unit?: string };

/** Offers for the prices the visitor sees. A missing price or 0 ("on request") is left out: an offer of 0 would read as free. */
export function offersJsonLd(offers: OfferFacts[]) {
  const list = offers
    .filter((o) => Number(o.price) > 0)
    .map((o) => {
      const price = { price: Number(o.price), priceCurrency: o.currency };
      return { '@type': 'Offer', name: o.name, ...(o.unit ? { priceSpecification: { '@type': 'UnitPriceSpecification', ...price, unitCode: o.unit } } : price) };
    });
  return list.length ? list : undefined;
}

/** Something the business does or sells, with its prices. `type` is a schema.org kind ("Service", "TaxiService", "TouristTrip"). */
export function serviceJsonLd(
  type: string,
  s: { name: string; path: string; description?: string | null; images?: string[]; areaServed?: string | null; offers?: OfferFacts[] },
  business: string,
  base: string,
) {
  return {
    '@context': 'https://schema.org',
    '@type': type,
    name: s.name,
    url: base + s.path,
    description: s.description || undefined,
    image: s.images?.length ? s.images.map((u) => absoluteUrl(base, u)) : undefined,
    areaServed: s.areaServed || undefined,
    provider: { '@type': 'Organization', '@id': `${base}/#business`, name: business, url: base },
    offers: offersJsonLd(s.offers ?? []),
  };
}

/** ItemList for an index page: the names and addresses of the cards on it. */
export function itemListJsonLd(items: { name: string; path: string }[], base: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, url: base + it.path })),
  };
}
