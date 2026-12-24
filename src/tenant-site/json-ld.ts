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
